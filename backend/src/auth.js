import crypto from 'node:crypto';
import { ORGANIZATION } from '../data/seedData.js';

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSecret() {
  return process.env.AUTH_SECRET || 'uniwork-ai-dev-secret-change-in-production';
}

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replaceAll('+', '-')
    .replaceAll('/', '_')
    .replaceAll('=', '');
}

function base64UrlDecode(str) {
  const normalized = str.replaceAll('-', '+').replaceAll('_', '/');
  const pad = normalized.length % 4;
  const padded = pad ? normalized + '='.repeat(4 - pad) : normalized;
  return Buffer.from(padded, 'base64').toString('utf8');
}

function sign(data) {
  return base64UrlEncode(
    crypto.createHmac('sha256', getSecret()).update(data).digest()
  );
}

/**
 * Creates a signed demo session token (always maps to default profile Karan Sharma).
 */
export function createAuthToken(loginEmail) {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const now = Date.now();
  const payload = base64UrlEncode(
    JSON.stringify({
      sub: 'admin-karan-sharma',
      name: ORGANIZATION.hrAdmin.name,
      role: ORGANIZATION.hrAdmin.role,
      loginEmail,
      iat: now,
      exp: now + TOKEN_TTL_MS,
    })
  );
  const signature = sign(`${header}.${payload}`);
  return `${header}.${payload}.${signature}`;
}

export function verifyAuthToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [header, payload, signature] = parts;
  const expectedSig = sign(`${header}.${payload}`);

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const decoded = JSON.parse(base64UrlDecode(payload));
    if (!decoded.exp || Date.now() > decoded.exp) return null;
    return decoded;
  } catch {
    return null;
  }
}

export function buildUserProfile(loginEmail) {
  return {
    ...ORGANIZATION.hrAdmin,
    loginEmail: loginEmail || ORGANIZATION.hrAdmin.email,
  };
}

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match ? match[1].trim() : null;
  const decoded = verifyAuthToken(token);

  if (!decoded) {
    return res.status(401).json({
      error: 'Authentication required. Please sign in again.',
    });
  }

  req.auth = decoded;
  req.user = buildUserProfile(decoded.loginEmail);
  return next();
}
