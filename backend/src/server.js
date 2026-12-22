import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import {
  createAuthToken,
  buildUserProfile,
  requireAuth,
} from './auth.js';
import {
  getEmployees,
  saveEmployees,
  resetEmployeesStore,
  computeInitials,
  pickGradient,
  createEmployeeId,
} from './store.js';
import {
  normalizeEmployeePayload,
  parseEmployeesCsv,
  exportEmployeesToCsv,
} from './csv.js';
import { ORGANIZATION, DEPARTMENTS } from '../data/seedData.js';

const app = express();
const PORT = Number(process.env.PORT) || 4000;

const configuredOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowVercelPreviews =
  (process.env.ALLOW_VERCEL_PREVIEWS || 'true').toLowerCase() === 'true';

app.use(
  cors({
    origin(origin, callback) {
      // Allow non-browser tools (curl, Render health checks)
      if (!origin) return callback(null, true);
      const clean = origin.replace(/\/+$/, '');
      if (configuredOrigins.includes(clean)) return callback(null, true);
      if (allowVercelPreviews && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(clean)) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(express.text({ type: 'text/csv', limit: '5mb' }));

// Health check for Render
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'uniwork-ai-backend',
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'uniwork-ai-backend',
    employeeCount: getEmployees().length,
    timestamp: new Date().toISOString(),
  });
});

// ---- Authentication (Demo Auth: any valid email & password -> Karan Sharma) ----
app.post('/api/auth/login', (req, res) => {
  const email = String(req.body?.email || '').trim();
  const password = String(req.body?.password || '').trim();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!password) {
    return res.status(400).json({ error: 'Please enter a password.' });
  }

  const token = createAuthToken(email);
  const user = buildUserProfile(email);

  return res.json({
    token,
    user,
    mode: 'demo-auth',
    message: `Signed in as ${user.name}`,
  });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user, mode: 'demo-auth' });
});

app.post('/api/auth/logout', (_req, res) => {
  res.json({ ok: true });
});

// ---- Metadata ----
app.get('/api/meta', requireAuth, (_req, res) => {
  res.json({
    organization: ORGANIZATION,
    departments: DEPARTMENTS,
  });
});

// ---- Employee CRUD & CSV ----
app.get('/api/employees', requireAuth, (req, res) => {
  const { search = '', department = '', status = '' } = req.query;
  const q = String(search).trim().toLowerCase();

  let list = getEmployees();
  if (department && department !== 'All') {
    list = list.filter((e) => e.department === department);
  }
  if (status && status !== 'All') {
    list = list.filter((e) => e.status === status);
  }
  if (q) {
    list = list.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.designation.toLowerCase().includes(q) ||
        e.department.toLowerCase().includes(q) ||
        e.location.toLowerCase().includes(q) ||
        e.email.toLowerCase().includes(q) ||
        (e.skills || []).some((s) => s.name.toLowerCase().includes(q))
    );
  }

  res.json({ employees: list, total: list.length });
});

app.get('/api/employees/export', requireAuth, (_req, res) => {
  const csv = exportEmployeesToCsv(getEmployees());
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="uniwork-employees.csv"');
  res.send(csv);
});

app.get('/api/employees/:id', requireAuth, (req, res) => {
  const found = getEmployees().find((e) => e.id === req.params.id);
  if (!found) {
    return res.status(404).json({ error: 'Employee not found.' });
  }
  return res.json({ employee: found });
});

app.post('/api/employees', requireAuth, (req, res) => {
  const normalized = normalizeEmployeePayload(req.body);
  if (!normalized.name) {
    return res.status(400).json({ error: 'Employee name is required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized.email)) {
    return res.status(400).json({ error: 'Please provide a valid work email.' });
  }

  const newEmployee = {
    ...normalized,
    id: createEmployeeId(),
    initials: computeInitials(normalized.name),
    avatarColor: pickGradient(normalized.name + normalized.email),
    highlights:
      Array.isArray(req.body?.highlights) && req.body.highlights.length > 0
        ? req.body.highlights
        : ['Added to UniWork AI employee directory'],
  };

  const next = [newEmployee, ...getEmployees()];
  saveEmployees(next);

  return res.status(201).json({ employee: newEmployee });
});

app.put('/api/employees/:id', requireAuth, (req, res) => {
  const list = getEmployees();
  const idx = list.findIndex((e) => e.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Employee not found.' });
  }

  const existing = list[idx];
  const merged = normalizeEmployeePayload({ ...existing, ...req.body });
  if (!merged.name) {
    return res.status(400).json({ error: 'Employee name is required.' });
  }

  const updated = {
    ...existing,
    ...merged,
    id: existing.id,
    initials: computeInitials(merged.name),
    avatarColor: existing.avatarColor,
    highlights: existing.highlights,
  };

  const next = [...list];
  next[idx] = updated;
  saveEmployees(next);

  return res.json({ employee: updated });
});

app.delete('/api/employees/:id', requireAuth, (req, res) => {
  const list = getEmployees();
  const target = list.find((e) => e.id === req.params.id);
  if (!target) {
    return res.status(404).json({ error: 'Employee not found.' });
  }

  const next = list.filter((e) => e.id !== req.params.id);
  saveEmployees(next);

  return res.json({ ok: true, deletedId: target.id });
});

// Bulk CSV / JSON import
app.post('/api/employees/import', requireAuth, (req, res) => {
  const duplicateMode = ['skip', 'update', 'add'].includes(req.body?.duplicateMode)
    ? req.body.duplicateMode
    : 'skip';

  let incoming = [];
  if (typeof req.body === 'string') {
    const parsed = parseEmployeesCsv(req.body);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    incoming = parsed.records;
  } else if (typeof req.body?.csv === 'string') {
    const parsed = parseEmployeesCsv(req.body.csv);
    if (parsed.error) return res.status(400).json({ error: parsed.error });
    incoming = parsed.records;
  } else if (Array.isArray(req.body?.employees)) {
    incoming = req.body.employees
      .map((item) => normalizeEmployeePayload(item))
      .filter((item) => item.name.length > 0);
  } else {
    return res.status(400).json({ error: 'Provide either "employees" array or "csv" string.' });
  }

  const next = [...getEmployees()];
  const emailIndexMap = new Map(
    next.map((emp, idx) => [emp.email.trim().toLowerCase(), idx])
  );

  let added = 0;
  let updated = 0;
  let skipped = 0;

  for (const draft of incoming) {
    const key = draft.email.trim().toLowerCase();
    const existingIdx = emailIndexMap.get(key);

    if (existingIdx !== undefined && duplicateMode === 'skip') {
      skipped += 1;
      continue;
    }

    if (existingIdx !== undefined && duplicateMode === 'update') {
      const existing = next[existingIdx];
      next[existingIdx] = {
        ...existing,
        ...draft,
        id: existing.id,
        initials: computeInitials(draft.name),
        avatarColor: existing.avatarColor,
        highlights: existing.highlights,
      };
      updated += 1;
      continue;
    }

    const newEmp = {
      ...draft,
      id: createEmployeeId(),
      initials: computeInitials(draft.name),
      avatarColor: pickGradient(draft.name + draft.email),
      highlights: draft.highlights?.length ? draft.highlights : ['Added via CSV bulk import'],
    };
    next.unshift(newEmp);
    for (const [k, v] of emailIndexMap.entries()) {
      emailIndexMap.set(k, v + 1);
    }
    emailIndexMap.set(key, 0);
    added += 1;
  }

  saveEmployees(next);

  return res.json({
    summary: { added, updated, skipped },
    employees: next,
  });
});

app.post('/api/employees/reset', requireAuth, (_req, res) => {
  const employees = resetEmployeesStore();
  res.json({ ok: true, employees });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error('[API Error]', err.message);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`UniWork AI backend listening on http://localhost:${PORT}`);
  if (!process.env.AUTH_SECRET) {
    console.warn('Note: AUTH_SECRET is not set; using default development secret.');
  }
});
