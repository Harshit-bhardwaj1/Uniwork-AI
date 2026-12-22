import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Users,
  BarChart3,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ORGANIZATION } from '../data/workforceData';
import { UniWorkLogo } from '../components/layout/Layout';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    const res = await login(email, password);
    if (!res.ok) {
      setError(res.error);
      setSubmitting(false);
      return;
    }

    navigate(redirectTo, { replace: true });
  };

  const fillDemo = () => {
    setEmail(ORGANIZATION.hrAdmin.email);
    setPassword('demo1234');
    setError('');
  };

  const { name, role, initials, avatar } = ORGANIZATION.hrAdmin;

  return (
    <div className="min-h-screen bg-slate-50 grid lg:grid-cols-12">
      {/* Left Brand / Executive Showcase Panel */}
      <div className="relative hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between overflow-hidden bg-slate-950 p-10 xl:p-14 text-white">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(37,99,235,0.34),_transparent_58%),radial-gradient(ellipse_at_bottom_right,_rgba(79,70,229,0.28),_transparent_56%),radial-gradient(ellipse_at_bottom_left,_rgba(13,148,136,0.16),_transparent_50%)]"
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

        {/* Brand */}
        <div className="relative z-10 flex items-center gap-3">
          <UniWorkLogo compact />
          <div>
            <div className="flex items-center gap-1.5 leading-none">
              <span className="text-lg font-extrabold tracking-tight text-white">
                UniWork
              </span>
              <span className="inline-flex items-center rounded-md bg-gradient-to-r from-blue-500 to-indigo-500 px-1.5 py-[3px] text-[10px] font-bold tracking-wider text-white">
                AI
              </span>
            </div>
            <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-200/70">
              Workforce Intelligence
            </span>
          </div>
        </div>

        {/* Center Pitch */}
        <div className="relative z-10 max-w-xl my-auto py-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/25 bg-blue-500/15 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-blue-200">
            <Sparkles className="h-3.5 w-3.5 text-blue-300" />
            Executive HR Platform
          </div>
          <h1 className="mt-5 text-3xl xl:text-4xl font-bold tracking-tight text-white leading-tight">
            Commerce that Connects{' '}
            <span className="bg-gradient-to-r from-amber-300 via-white to-emerald-300 bg-clip-text text-transparent">
              Bharat
            </span>
          </h1>
          <p className="mt-4 text-sm xl:text-base leading-relaxed text-slate-300">
            Unified employee intelligence, real-time competency heatmaps, CSV roster management,
            and AI-powered skill gap roadmaps—built for people leaders at scale.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              { icon: Users, label: 'Employee CRUD', sub: 'Add, edit & import' },
              { icon: BarChart3, label: 'Live Analytics', sub: 'Skills & engagement' },
              { icon: ShieldCheck, label: 'Demo Auth', sub: 'Instant workspace' },
            ].map(({ icon: Icon, label, sub }) => (
              <div
                key={label}
                className="rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-sm"
              >
                <Icon className="h-4 w-4 text-blue-300" />
                <p className="mt-2 text-xs font-semibold text-white">{label}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{sub}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Default Workspace Profile Preview */}
        <div className="relative z-10 flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-md max-w-md">
          <div className="h-12 w-12 shrink-0 rounded-full p-[2px] bg-gradient-to-tr from-blue-400 to-emerald-300">
            {avatar && !imgError ? (
              <img
                src={avatar}
                alt={name}
                onError={() => setImgError(true)}
                className="h-full w-full rounded-full object-cover bg-slate-800"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center rounded-full bg-slate-800 text-sm font-bold text-white">
                {initials}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-300">
              Default Signed-In Profile
            </p>
            <p className="truncate text-sm font-semibold text-white">{name}</p>
            <p className="truncate text-xs text-slate-300">{role}</p>
          </div>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-12 xl:px-16">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile Brand */}
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <UniWorkLogo />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse-dot" />
              Demo Auth
            </span>
          </div>

          <div className="card-surface p-7 sm:p-8 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
                  Sign in to UniWork AI
                </h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-500">
                  Enter any email and password to open Karan Sharma’s workspace.
                </p>
              </div>
            </div>

            {/* Demo info pill */}
            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-2.5">
              <div className="text-[11px] leading-snug text-blue-900">
                <span className="font-semibold">Demo Access:</span> Any valid email &amp; password
                signs in as <strong>{name}</strong>.
              </div>
              <button
                type="button"
                onClick={fillDemo}
                className="shrink-0 rounded-lg bg-white border border-blue-200 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-100/70 transition-colors cursor-pointer"
              >
                Auto-fill
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Work Email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="you@company.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter any password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500/30 disabled:opacity-60 transition-colors cursor-pointer"
              >
                <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
              <span>{ORGANIZATION.name}</span>
              <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                <ShieldCheck className="h-3.5 w-3.5" />
                Client-side demo session
              </span>
            </div>
          </div>

          <p className="mt-5 text-center text-[11px] text-slate-400 lg:hidden">
            “Commerce that Connects Bharat”
          </p>
        </div>
      </div>
    </div>
  );
}
