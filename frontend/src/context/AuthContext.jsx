import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import { ORGANIZATION } from '../data/workforceData';
import { apiRequest, AUTH_STORAGE_KEY } from '../lib/api';

const AuthContext = createContext(null);

function loadSession() {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.authenticated && parsed?.user?.name) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function saveSession(nextSession) {
  try {
    if (nextSession) {
      window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextSession));
    } else {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors (private mode / quota)
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadSession());

  // Softly verify existing backend token without logging out on transient network errors
  useEffect(() => {
    if (!session?.token) return;
    let active = true;
    apiRequest('/api/auth/me', { timeoutMs: 8000 })
      .then((res) => {
        if (!active || !res?.user) return;
        const refreshed = { ...session, user: res.user, source: 'backend' };
        setSession(refreshed);
        saveSession(refreshed);
      })
      .catch((err) => {
        if (err?.status === 401 && active) {
          saveSession(null);
          setSession(null);
        }
      });
    return () => {
      active = false;
    };
    // Only validate once on mount / token presence
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.token]);

  const login = useCallback(async (email, password) => {
    const cleanEmail = (email || '').trim();
    const cleanPassword = (password || '').trim();

    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!cleanPassword) {
      return { ok: false, error: 'Please enter a password.' };
    }

    try {
      const data = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { email: cleanEmail, password: cleanPassword },
      });

      const nextSession = {
        authenticated: true,
        source: 'backend',
        token: data.token,
        enteredEmail: cleanEmail,
        loggedInAt: new Date().toISOString(),
        user: data.user || { ...ORGANIZATION.hrAdmin, loginEmail: cleanEmail },
      };
      saveSession(nextSession);
      setSession(nextSession);
      return { ok: true, session: nextSession };
    } catch (err) {
      // Explicit validation errors from server should be shown directly
      if (err?.status === 400 || err?.status === 401) {
        return { ok: false, error: err.message };
      }

      // Graceful offline fallback so UI demo still works if backend isn't running
      const fallbackSession = {
        authenticated: true,
        source: 'local',
        token: null,
        enteredEmail: cleanEmail,
        loggedInAt: new Date().toISOString(),
        user: {
          ...ORGANIZATION.hrAdmin,
          loginEmail: cleanEmail,
        },
      };
      saveSession(fallbackSession);
      setSession(fallbackSession);
      return { ok: true, session: fallbackSession };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST', timeoutMs: 3000 });
    } catch {
      // Ignore logout network errors
    }
    saveSession(null);
    setSession(null);
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      authSource: session?.source ?? null,
      isAuthenticated: Boolean(session?.authenticated),
      login,
      logout,
    }),
    [session, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
