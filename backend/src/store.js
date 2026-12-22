import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SEED_EMPLOYEES } from '../data/seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STORE_PATH = path.resolve(__dirname, '../data/store.json');

const AVATAR_GRADIENTS = [
  'from-blue-600 to-indigo-600',
  'from-indigo-600 to-violet-600',
  'from-teal-600 to-emerald-600',
  'from-sky-600 to-blue-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-pink-600',
  'from-slate-700 to-slate-900',
  'from-cyan-600 to-teal-600',
];

export function computeInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function pickGradient(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % AVATAR_GRADIENTS.length;
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

export function createEmployeeId() {
  return `emp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

let employeesCache = null;

function persist(list) {
  employeesCache = list;
  try {
    const dir = path.dirname(STORE_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    const tempPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify({ employees: list, updatedAt: new Date().toISOString() }, null, 2), 'utf8');
    fs.renameSync(tempPath, STORE_PATH);
  } catch (err) {
    console.warn('Warning: could not persist store.json (continuing in memory):', err.message);
  }
}

export function getEmployees() {
  if (employeesCache) return employeesCache;

  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.employees)) {
        employeesCache = parsed.employees;
        return employeesCache;
      }
    }
  } catch (err) {
    console.warn('Warning: could not read store.json, reseeding defaults:', err.message);
  }

  employeesCache = structuredClone(SEED_EMPLOYEES);
  persist(employeesCache);
  return employeesCache;
}

export function saveEmployees(nextList) {
  persist(nextList);
  return employeesCache;
}

export function resetEmployeesStore() {
  const fresh = structuredClone(SEED_EMPLOYEES);
  persist(fresh);
  return fresh;
}
