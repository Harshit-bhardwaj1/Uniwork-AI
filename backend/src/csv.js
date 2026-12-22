import { DEPARTMENTS } from '../data/seedData.js';

const VALID_DEPARTMENTS = DEPARTMENTS.map((d) => d.name);
const VALID_STATUSES = ['Active', 'On Leave', 'Probation'];

export function clampNumber(raw, fallback, min, max) {
  const num = Number(String(raw ?? '').replace('%', '').trim());
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

export function resolveDepartment(raw) {
  if (!raw) return VALID_DEPARTMENTS[0];
  const lower = String(raw).trim().toLowerCase();
  const exact = VALID_DEPARTMENTS.find((d) => d.toLowerCase() === lower);
  if (exact) return exact;
  const partial = VALID_DEPARTMENTS.find(
    (d) => d.toLowerCase().includes(lower) || lower.includes(d.split(' ')[0].toLowerCase())
  );
  return partial || VALID_DEPARTMENTS[0];
}

export function resolveStatus(raw) {
  if (!raw) return 'Active';
  const lower = String(raw).trim().toLowerCase();
  const match = VALID_STATUSES.find((s) => s.toLowerCase() === lower);
  if (match) return match;
  if (lower.includes('leave')) return 'On Leave';
  if (lower.includes('prob')) return 'Probation';
  return 'Active';
}

export function parseCsvRows(text) {
  const input = String(text || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    const next = input[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell.trim());
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
      cell = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell.trim());
      if (row.some((v) => v !== '')) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((v) => v !== '')) rows.push(row);
  return rows;
}

const HEADER_ALIASES = {
  name: 'name',
  fullname: 'name',
  employeename: 'name',
  email: 'email',
  workemail: 'email',
  department: 'department',
  dept: 'department',
  designation: 'designation',
  role: 'designation',
  title: 'designation',
  jobtitle: 'designation',
  location: 'location',
  city: 'location',
  status: 'status',
  experience: 'experience',
  exp: 'experience',
  years: 'experience',
  tenure: 'tenure',
  manager: 'manager',
  reportsto: 'manager',
  performance: 'performanceScore',
  performancescore: 'performanceScore',
  perf: 'performanceScore',
  engagement: 'engagementScore',
  engagementscore: 'engagementScore',
  eng: 'engagementScore',
  attendance: 'attendanceRate',
  attendancerate: 'attendanceRate',
  skills: 'skills',
  bio: 'bio',
  about: 'bio',
  airecommendation: 'aiRecommendation',
  recommendation: 'aiRecommendation',
};

function normalizeHeader(h) {
  return String(h || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

export function parseSkillsString(raw) {
  if (!raw || !String(raw).trim()) return [];
  const str = String(raw).trim();
  const parts = str.includes('|')
    ? str.split('|')
    : str.includes(';')
    ? str.split(';')
    : str.split(',');

  return parts
    .map((token) => token.trim())
    .filter(Boolean)
    .map((token) => {
      const [skillName, levelRaw, catRaw] = token.split(':').map((s) => s.trim());
      if (!skillName) return null;
      const category = catRaw && catRaw.toLowerCase().startsWith('s') ? 'Soft' : 'Technical';
      return {
        name: skillName,
        level: clampNumber(levelRaw, 75, 0, 100),
        category,
      };
    })
    .filter(Boolean);
}

export function normalizeEmployeePayload(input = {}) {
  const name = String(input.name || '').trim();
  const department = resolveDepartment(input.department);
  const emailRaw = String(input.email || '').trim();
  const email =
    emailRaw ||
    (name
      ? `${name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '')}@unicommerce.ai`
      : '');
  const designation = String(input.designation || '').trim() || 'Team Member';
  const experience = clampNumber(input.experience, 3, 0, 50);

  let skills = [];
  if (Array.isArray(input.skills)) {
    skills = input.skills
      .map((s) => ({
        name: String(s?.name || '').trim(),
        level: clampNumber(s?.level, 75, 0, 100),
        category: s?.category === 'Soft' ? 'Soft' : 'Technical',
      }))
      .filter((s) => s.name.length > 0);
  } else if (typeof input.skills === 'string') {
    skills = parseSkillsString(input.skills);
  }

  return {
    name,
    email,
    department,
    designation,
    location: String(input.location || '').trim() || 'Bengaluru, IN',
    status: resolveStatus(input.status),
    experience,
    tenure: String(input.tenure || '').trim() || `${Math.max(0.5, Math.min(experience, 1.5)).toFixed(1)} yrs`,
    manager: String(input.manager || '').trim() || 'Karan Sharma',
    performanceScore: clampNumber(input.performanceScore, 80, 0, 100),
    engagementScore: clampNumber(input.engagementScore, 78, 0, 100),
    attendanceRate: clampNumber(input.attendanceRate, 96, 0, 100),
    bio:
      String(input.bio || '').trim() ||
      `Contributes to ${department} initiatives and cross-functional delivery.`,
    skills:
      skills.length > 0
        ? skills
        : [{ name: 'Domain Knowledge', level: 78, category: 'Technical' }],
    highlights: Array.isArray(input.highlights) && input.highlights.length > 0
      ? input.highlights.map((h) => String(h))
      : ['Added via UniWork AI API'],
    aiRecommendation:
      String(input.aiRecommendation || '').trim() ||
      `Align Q1 development goals with ${department} competency benchmarks.`,
  };
}

export function parseEmployeesCsv(text) {
  const rows = parseCsvRows(text);
  if (rows.length < 2) {
    return { records: [], error: 'CSV must contain a header row and at least one employee row.' };
  }

  const headers = rows[0].map((h) => HEADER_ALIASES[normalizeHeader(h)] || null);
  if (!headers.includes('name')) {
    return { records: [], error: 'CSV is missing a required "name" column.' };
  }

  const records = [];
  for (const cols of rows.slice(1)) {
    const raw = {};
    headers.forEach((field, idx) => {
      if (field) raw[field] = cols[idx] ?? '';
    });
    if (!String(raw.name || '').trim()) continue;
    records.push(normalizeEmployeePayload(raw));
  }

  return { records, error: null };
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportEmployeesToCsv(employees) {
  const headers = [
    'name',
    'email',
    'department',
    'designation',
    'location',
    'status',
    'experience',
    'tenure',
    'manager',
    'performanceScore',
    'engagementScore',
    'attendanceRate',
    'skills',
    'bio',
  ];

  const lines = [headers.join(',')];
  for (const emp of employees) {
    const skillsStr = (emp.skills || [])
      .map((s) => `${s.name}:${s.level}:${s.category}`)
      .join('|');
    lines.push(
      [
        emp.name,
        emp.email,
        emp.department,
        emp.designation,
        emp.location,
        emp.status,
        emp.experience,
        emp.tenure,
        emp.manager,
        emp.performanceScore,
        emp.engagementScore,
        emp.attendanceRate,
        skillsStr,
        emp.bio,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}
