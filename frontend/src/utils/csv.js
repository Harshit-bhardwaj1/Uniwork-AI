import { DEPARTMENTS } from '../data/workforceData.js';

const VALID_DEPARTMENTS = DEPARTMENTS.map((d) => d.name);
const VALID_STATUSES = ['Active', 'On Leave', 'Probation'];

/**
 * Minimal RFC-4180 CSV parser handling quoted fields, escaped quotes (""),
 * embedded commas/newlines, and CRLF or LF line endings.
 */
export function parseCsvRows(text) {
  const input = (text || '').replace(/^\uFEFF/, ''); // Strip UTF-8 BOM if present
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

function clampNumber(raw, fallback, min, max) {
  const num = Number(String(raw ?? '').replace('%', '').trim());
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

function normalizeHeader(h) {
  return String(h || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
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

function resolveDepartment(raw) {
  if (!raw) return VALID_DEPARTMENTS[0];
  const lower = raw.trim().toLowerCase();
  const exact = VALID_DEPARTMENTS.find((d) => d.toLowerCase() === lower);
  if (exact) return exact;
  const partial = VALID_DEPARTMENTS.find(
    (d) => d.toLowerCase().includes(lower) || lower.includes(d.split(' ')[0].toLowerCase())
  );
  return partial || VALID_DEPARTMENTS[0];
}

function resolveStatus(raw) {
  if (!raw) return 'Active';
  const lower = raw.trim().toLowerCase();
  const match = VALID_STATUSES.find((s) => s.toLowerCase() === lower);
  if (match) return match;
  if (lower.includes('leave')) return 'On Leave';
  if (lower.includes('prob')) return 'Probation';
  return 'Active';
}

/**
 * Parses skills column like:
 *   "React:90:Technical|Leadership:75:Soft"
 *   "React:90; Node.js:85"
 *   "React, Node.js, SQL"
 */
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
      const category =
        catRaw && catRaw.toLowerCase().startsWith('s') ? 'Soft' : 'Technical';
      return {
        name: skillName,
        level: clampNumber(levelRaw, 75, 0, 100),
        category,
      };
    })
    .filter(Boolean);
}

export function formatSkillsForCsv(skills = []) {
  return skills.map((s) => `${s.name}:${s.level}:${s.category}`).join('|');
}

/**
 * Parses an employee CSV string into normalized employee drafts + row-level issues.
 */
export function parseEmployeesCsv(text) {
  const rows = parseCsvRows(text);
  if (rows.length < 2) {
    return {
      records: [],
      error: 'CSV must contain a header row and at least one employee row.',
    };
  }

  const headers = rows[0].map((h) => HEADER_ALIASES[normalizeHeader(h)] || null);
  const hasNameCol = headers.includes('name');
  if (!hasNameCol) {
    return {
      records: [],
      error: 'CSV is missing a required "name" column.',
    };
  }

  const records = rows.slice(1).map((cols, idx) => {
    const raw = {};
    headers.forEach((field, colIdx) => {
      if (field) raw[field] = cols[colIdx] ?? '';
    });

    const warnings = [];
    const errors = [];
    const name = (raw.name || '').trim();
    if (!name) {
      errors.push('Missing name');
    }

    const emailRaw = (raw.email || '').trim();
    const generatedEmail = name
      ? `${name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.+|\.+$/g, '')}@unicommerce.ai`
      : '';
    const email = emailRaw || generatedEmail;
    if (!emailRaw && name) {
      warnings.push('Email auto-generated');
    } else if (emailRaw && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw)) {
      warnings.push('Unusual email format');
    }

    const department = resolveDepartment(raw.department);
    if (raw.department && department.toLowerCase() !== raw.department.trim().toLowerCase()) {
      warnings.push(`Dept mapped to ${department}`);
    }

    const parsedSkills = parseSkillsString(raw.skills);
    const experience = clampNumber(raw.experience, 3, 0, 50);

    return {
      rowNumber: idx + 2,
      valid: errors.length === 0,
      errors,
      warnings,
      employee: {
        name,
        email,
        department,
        designation: (raw.designation || '').trim() || 'Team Member',
        location: (raw.location || '').trim() || 'Bengaluru, IN',
        status: resolveStatus(raw.status),
        experience,
        tenure: (raw.tenure || '').trim() || `${Math.max(0.5, Math.min(experience, 1.5)).toFixed(1)} yrs`,
        manager: (raw.manager || '').trim() || 'Karan Sharma',
        performanceScore: clampNumber(raw.performanceScore, 80, 0, 100),
        engagementScore: clampNumber(raw.engagementScore, 78, 0, 100),
        attendanceRate: clampNumber(raw.attendanceRate, 96, 0, 100),
        bio: (raw.bio || '').trim() || `Contributes to ${department} initiatives and cross-functional delivery.`,
        skills: parsedSkills.length > 0
          ? parsedSkills
          : [{ name: 'Domain Knowledge', level: 78, category: 'Technical' }],
        highlights: ['Added via CSV bulk import'],
        aiRecommendation:
          (raw.aiRecommendation || '').trim() ||
          `Monitor Q1 ramp and assign targeted upskilling plan aligned with ${department} benchmarks.`,
      },
    };
  });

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
        formatSkillsForCsv(emp.skills),
        emp.bio,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  return lines.join('\r\n');
}

export function getSampleCsvTemplate() {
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

  const rows = [
    [
      'Rohan Verma',
      'rohan.verma@unicommerce.ai',
      'Engineering',
      'Backend Engineer',
      'Gurugram, IN',
      'Active',
      5,
      '1.8 yrs',
      'Arjun Mehta',
      87,
      83,
      97,
      'System Design:84:Technical|Cloud Architecture:76:Technical|Collaboration:82:Soft',
      'Builds order-sync APIs and warehouse integrations for high-volume sellers.',
    ],
    [
      'Ananya Iyer',
      'ananya.iyer@unicommerce.ai',
      'Product & Design',
      'Product Analyst',
      'Bengaluru, IN',
      'Active',
      4,
      '1.2 yrs',
      'Maya Lin',
      90,
      86,
      98,
      'Data Analytics & SQL:91:Technical|Product Strategy:80:Soft|AI & Data Literacy:84:Technical',
      'Leads funnel diagnostics and self-serve reporting dashboards for enterprise brands.',
    ],
  ];

  return [
    headers.join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ].join('\r\n');
}

export function downloadCsvFile(filename, content) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
