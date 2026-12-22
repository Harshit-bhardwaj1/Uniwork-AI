import React, { useEffect, useState, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { ORGANIZATION } from '../../data/workforceData';

export const WELCOME_STORAGE_KEY = 'uniwork_welcome_seen_v1';
const AUTO_DISMISS_MS = 5000;
const EXIT_DURATION_MS = 520;

export function hasSeenWelcome() {
  try {
    return window.localStorage.getItem(WELCOME_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markWelcomeSeen() {
  try {
    window.localStorage.setItem(WELCOME_STORAGE_KEY, 'true');
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function WelcomeOverlay({ onComplete }) {
  const [exiting, setExiting] = useState(false);
  const [imgError, setImgError] = useState(false);
  const dismissedRef = useRef(false);
  const exitTimerRef = useRef(null);

  const dismiss = useCallback(() => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    setExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      onComplete?.();
    }, EXIT_DURATION_MS);
  }, [onComplete]);

  useEffect(() => {
    // Mark as seen immediately so refreshes or subsequent visits won't replay it
    markWelcomeSeen();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const autoTimer = window.setTimeout(dismiss, AUTO_DISMISS_MS);

    const handleKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dismiss();
      }
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(autoTimer);
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      window.removeEventListener('keydown', handleKey);
    };
  }, [dismiss]);

  const { name, role, initials, avatar } = ORGANIZATION.hrAdmin;

  return createPortal(
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-slate-950 px-6 transition-all duration-500 ease-out ${
        exiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={`Welcome ${name}`}
    >
      {/* Ambient background glow */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(37,99,235,0.28),_transparent_58%),radial-gradient(ellipse_at_bottom_right,_rgba(79,70,229,0.22),_transparent_55%),radial-gradient(ellipse_at_bottom_left,_rgba(13,148,136,0.12),_transparent_50%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
        aria-hidden="true"
      />

      {/* Centered content */}
      <div className="relative z-10 flex w-full max-w-xl flex-col items-center text-center">
        {/* Subtle brand badge */}
        <div
          className="welcome-rise inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-blue-200 backdrop-blur-sm"
          style={{ animationDelay: '0.08s' }}
        >
          <Sparkles className="h-3.5 w-3.5 text-blue-300" />
          UniWork AI · Executive Workspace
        </div>

        {/* Profile portrait with animated halo ring */}
        <div
          className="welcome-pop relative mt-9"
          style={{ animationDelay: '0.2s' }}
        >
          <span
            className="welcome-halo pointer-events-none absolute -inset-3 rounded-full border border-blue-400/35"
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute -inset-1.5 rounded-full bg-gradient-to-tr from-blue-500 via-indigo-400 to-teal-300 opacity-75 blur-[6px]"
            aria-hidden="true"
          />
          <div className="relative h-28 w-28 sm:h-32 sm:w-32 rounded-full p-[3px] bg-gradient-to-tr from-blue-500 via-indigo-400 to-sky-200 shadow-[0_20px_50px_-12px_rgba(37,99,235,0.55)]">
            {avatar && !imgError ? (
              <img
                src={avatar}
                alt={name}
                onError={() => setImgError(true)}
                className="h-full w-full rounded-full object-cover object-center bg-slate-900"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-slate-800 to-blue-700 text-3xl font-bold text-white">
                {initials}
              </div>
            )}
          </div>
        </div>

        {/* Name & Designation */}
        <p
          className="welcome-rise mt-7 text-xs font-medium uppercase tracking-[0.22em] text-slate-400"
          style={{ animationDelay: '0.42s' }}
        >
          Welcome Back
        </p>
        <h1
          className="welcome-rise mt-2 text-3xl sm:text-4xl font-bold tracking-tight text-white"
          style={{ animationDelay: '0.52s' }}
        >
          {name}
        </h1>
        <p
          className="welcome-rise mt-2 text-sm sm:text-base font-medium text-blue-300"
          style={{ animationDelay: '0.64s' }}
        >
          {role}
        </p>

        {/* Expanding accent divider */}
        <div
          className="welcome-line my-6 h-px w-36 bg-gradient-to-r from-transparent via-blue-400/80 to-transparent"
          style={{ animationDelay: '0.78s' }}
          aria-hidden="true"
        />

        {/* Tagline */}
        <p
          className="welcome-rise text-base sm:text-lg font-medium tracking-[0.02em] text-slate-200"
          style={{ animationDelay: '0.9s' }}
        >
          “Commerce that Connects{' '}
          <span className="bg-gradient-to-r from-amber-300 via-white to-emerald-300 bg-clip-text font-semibold text-transparent">
            Bharat
          </span>
          ”
        </p>

        {/* Skip / Enter button */}
        <button
          type="button"
          onClick={dismiss}
          className="welcome-rise mt-10 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-2 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/20 hover:border-white/30 transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-400/60"
          style={{ animationDelay: '1.05s' }}
        >
          Enter Dashboard
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Subtle auto-advance progress bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1 bg-white/5">
        <div
          className="welcome-progress h-full bg-gradient-to-r from-blue-500 via-indigo-400 to-emerald-400"
          style={{ animationDuration: `${AUTO_DISMISS_MS}ms` }}
        />
      </div>
    </div>,
    document.body
  );
}
