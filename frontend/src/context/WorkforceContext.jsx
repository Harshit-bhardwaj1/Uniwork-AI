import React, { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import { EMPLOYEES as INITIAL_EMPLOYEES } from '../data/workforceData';
import { useAuth } from './AuthContext';
import { apiRequest } from '../lib/api';

const EMPLOYEES_STORAGE_KEY = 'uniwork_employees_v1';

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
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'EM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function pickGradient(seed = '') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % AVATAR_GRADIENTS.length;
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

function createId() {
  return `emp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function loadEmployees() {
  try {
    const raw = window.localStorage.getItem(EMPLOYEES_STORAGE_KEY);
    if (!raw) return INITIAL_EMPLOYEES;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_EMPLOYEES;
  } catch {
    return INITIAL_EMPLOYEES;
  }
}

const WorkforceContext = createContext(null);

export function WorkforceProvider({ children }) {
  const { isAuthenticated, session } = useAuth();
  const [employees, setEmployees] = useState(() => loadEmployees());
  const [syncMode, setSyncMode] = useState('local'); // 'api' | 'local'
  const [loading, setLoading] = useState(false);

  const hasBackendToken = Boolean(isAuthenticated && session?.token);

  useEffect(() => {
    try {
      window.localStorage.setItem(EMPLOYEES_STORAGE_KEY, JSON.stringify(employees));
    } catch {
      // Ignore storage quota or privacy-mode errors
    }
  }, [employees]);

  // Sync employees from backend API once authenticated
  useEffect(() => {
    if (!hasBackendToken) {
      setSyncMode('local');
      return;
    }

    let active = true;
    setLoading(true);
    apiRequest('/api/employees')
      .then((res) => {
        if (!active || !Array.isArray(res?.employees)) return;
        setEmployees(res.employees);
        setSyncMode('api');
      })
      .catch(() => {
        if (active) setSyncMode('local');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [hasBackendToken]);

  const addEmployee = useCallback(
    async (draft) => {
      if (hasBackendToken) {
        try {
          const res = await apiRequest('/api/employees', {
            method: 'POST',
            body: draft,
          });
          if (res?.employee) {
            setEmployees((prev) => [res.employee, ...prev]);
            setSyncMode('api');
            return res.employee;
          }
        } catch (err) {
          if (err?.status === 400 || err?.status === 401) throw err;
          setSyncMode('local');
        }
      }

      const name = draft.name.trim();
      const newEmp = {
        ...draft,
        id: createId(),
        name,
        initials: computeInitials(name),
        avatarColor: draft.avatarColor || pickGradient(name),
        highlights: draft.highlights?.length
          ? draft.highlights
          : ['Added to UniWork AI employee directory'],
        aiRecommendation:
          draft.aiRecommendation?.trim() ||
          `Set Q1 growth goals aligned with ${draft.department} competency benchmarks.`,
      };
      setEmployees((prev) => [newEmp, ...prev]);
      return newEmp;
    },
    [hasBackendToken]
  );

  const updateEmployee = useCallback(
    async (id, patch) => {
      if (hasBackendToken) {
        try {
          const res = await apiRequest(`/api/employees/${encodeURIComponent(id)}`, {
            method: 'PUT',
            body: patch,
          });
          if (res?.employee) {
            setEmployees((prev) =>
              prev.map((emp) => (emp.id === id ? res.employee : emp))
            );
            setSyncMode('api');
            return res.employee;
          }
        } catch (err) {
          if (err?.status === 400 || err?.status === 401) throw err;
          setSyncMode('local');
        }
      }

      let updatedRecord = null;
      setEmployees((prev) =>
        prev.map((emp) => {
          if (emp.id !== id) return emp;
          const nextName = (patch.name ?? emp.name).trim();
          updatedRecord = {
            ...emp,
            ...patch,
            id: emp.id,
            name: nextName,
            initials: computeInitials(nextName),
          };
          return updatedRecord;
        })
      );
      return updatedRecord;
    },
    [hasBackendToken]
  );

  const deleteEmployee = useCallback(
    async (id) => {
      if (hasBackendToken) {
        try {
          await apiRequest(`/api/employees/${encodeURIComponent(id)}`, {
            method: 'DELETE',
          });
          setSyncMode('api');
        } catch (err) {
          if (err?.status === 401) throw err;
          setSyncMode('local');
        }
      }
      setEmployees((prev) => prev.filter((emp) => emp.id !== id));
    },
    [hasBackendToken]
  );

  const importEmployees = useCallback(
    async (incomingList, duplicateMode = 'skip') => {
      if (hasBackendToken) {
        try {
          const res = await apiRequest('/api/employees/import', {
            method: 'POST',
            body: { employees: incomingList, duplicateMode },
          });
          if (Array.isArray(res?.employees)) {
            setEmployees(res.employees);
            setSyncMode('api');
            return res.summary || { added: incomingList.length, updated: 0, skipped: 0 };
          }
        } catch (err) {
          if (err?.status === 400 || err?.status === 401) throw err;
          setSyncMode('local');
        }
      }

      const next = [...employees];
      const emailIndexMap = new Map(
        next.map((emp, idx) => [emp.email.trim().toLowerCase(), idx])
      );

      let added = 0;
      let updated = 0;
      let skipped = 0;

      for (const draft of incomingList) {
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
          id: createId(),
          initials: computeInitials(draft.name),
          avatarColor: pickGradient(draft.name + draft.email),
        };
        next.unshift(newEmp);
        for (const [k, v] of emailIndexMap.entries()) {
          emailIndexMap.set(k, v + 1);
        }
        emailIndexMap.set(key, 0);
        added += 1;
      }

      setEmployees(next);
      return { added, updated, skipped };
    },
    [employees, hasBackendToken]
  );

  const resetEmployees = useCallback(async () => {
    if (hasBackendToken) {
      try {
        const res = await apiRequest('/api/employees/reset', { method: 'POST' });
        if (Array.isArray(res?.employees)) {
          setEmployees(res.employees);
          setSyncMode('api');
          return;
        }
      } catch {
        setSyncMode('local');
      }
    }

    setEmployees(INITIAL_EMPLOYEES);
    try {
      window.localStorage.removeItem(EMPLOYEES_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, [hasBackendToken]);

  const value = useMemo(
    () => ({
      employees,
      defaultCount: INITIAL_EMPLOYEES.length,
      syncMode,
      loading,
      addEmployee,
      updateEmployee,
      deleteEmployee,
      importEmployees,
      resetEmployees,
    }),
    [
      employees,
      syncMode,
      loading,
      addEmployee,
      updateEmployee,
      deleteEmployee,
      importEmployees,
      resetEmployees,
    ]
  );

  return (
    <WorkforceContext.Provider value={value}>
      {children}
    </WorkforceContext.Provider>
  );
}

export function useWorkforce() {
  const ctx = useContext(WorkforceContext);
  if (!ctx) {
    throw new Error('useWorkforce must be used inside a WorkforceProvider');
  }
  return ctx;
}
