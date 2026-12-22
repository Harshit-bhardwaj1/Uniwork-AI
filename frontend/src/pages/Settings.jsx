import React, { useState } from 'react';
import {
  Building2,
  Cpu,
  ShieldCheck,
  Bell,
  Download,
  Check,
  Database,
  Globe,
  LogOut,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ORGANIZATION, ORG_KPIS, DEPARTMENTS } from '../data/workforceData';
import { useAuth } from '../context/AuthContext';
import { useWorkforce } from '../context/WorkforceContext';
import { ChartCard } from '../components/ui/ChartCard';
import { Badge } from '../components/ui/Badge';
import { EmployeeAvatar } from '../components/ui/EmployeeAvatar';

export function Settings() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { employees } = useWorkforce();
  const currentUser = user || ORGANIZATION.hrAdmin;
  const [notifPrefs, setNotifPrefs] = useState({
    skillGapAlerts: true,
    engagementRisk: true,
    weeklyDigest: true,
    aiBetaSignals: false,
  });
  const [savedToast, setSavedToast] = useState(false);

  const togglePref = (key) => {
    setNotifPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2000);
  };

  const handleExportSampleJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      organization: ORGANIZATION.name,
      kpis: ORG_KPIS,
      departments: DEPARTMENTS,
      featuredEmployees: employees.length,
      note: 'UniWork AI Demo Prototype dataset — synthetic organizational metrics.',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'uniwork-ai-demo-snapshot.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-fade-in space-y-6 max-w-5xl">
      {/* Feedback Toast */}
      {savedToast && (
        <div className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg">
          <Check className="h-4 w-4 text-emerald-400" />
          Preference updated for this demo session
        </div>
      )}

      {/* Workspace Profile */}
      <ChartCard
        title="Demo Workspace & Admin Profile"
        subtitle="Active organizational context displayed across UniWork AI"
        action={
          <div className="flex items-center gap-2">
            <Badge variant="blue">Signed In</Badge>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/login', { replace: true });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        }
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <EmployeeAvatar
              src={currentUser.avatar}
              alt={currentUser.name}
              initials={currentUser.initials}
              colorClass="from-slate-800 to-blue-700"
              size="xl"
            />
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {currentUser.name}
              </h3>
              <p className="text-xs text-slate-500">{currentUser.role}</p>
              <p className="mt-1 text-xs font-medium text-slate-600">
                {currentUser.email}
              </p>
              {currentUser.loginEmail && currentUser.loginEmail !== currentUser.email && (
                <p className="mt-0.5 text-[11px] text-slate-400">
                  Signed in with: {currentUser.loginEmail}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Company
              </p>
              <p className="mt-0.5 font-semibold text-slate-900 flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 text-blue-600" />
                {ORGANIZATION.name}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                Period
              </p>
              <p className="mt-0.5 font-semibold text-slate-900">
                {ORGANIZATION.periodLabel}
              </p>
            </div>
          </div>
        </div>
      </ChartCard>

      {/* AI Engine Configuration */}
      <ChartCard
        title="AI Engine Mode"
        subtitle="Transparent status for the Skill Gap Analyzer and HR Copilot"
        action={<Badge variant="emerald" dot>Deterministic Engine Active</Badge>}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Cpu className="h-4 w-4 text-blue-600" />
              Demo Mode (Enabled)
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              All insights, skill gap scores, and Copilot responses run locally against our
              consistent FY26 Q4 sample dataset. Zero latency spikes, zero billing risk, and zero
              API secrets in frontend code.
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Globe className="h-4 w-4 text-slate-500" />
              Live LLM Integration (Optional)
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              To connect OpenAI or Gemini in production, add a Vercel Serverless Function at{' '}
              <code className="rounded bg-white px-1 py-0.5 border border-slate-200 text-[11px] font-mono">
                /api/copilot
              </code>{' '}
              storing the API key server-side in environment variables.
            </p>
          </div>
        </div>
      </ChartCard>

      {/* Notification Preferences */}
      <ChartCard
        title="Signal & Alert Preferences"
        subtitle="Configure which automated workforce signals notify HR leadership"
        action={<Bell className="h-4 w-4 text-slate-400" />}
      >
        <div className="divide-y divide-slate-100">
          {[
            {
              key: 'skillGapAlerts',
              title: 'Critical Skill Gap Alerts',
              desc: 'Notify when any department competency trails target benchmarks by 15% or more.',
            },
            {
              key: 'engagementRisk',
              title: 'Engagement & Burnout Watch',
              desc: 'Surface early warning signals when department engagement falls below 70%.',
            },
            {
              key: 'weeklyDigest',
              title: 'Weekly Executive Pulse Digest',
              desc: 'Send Monday morning summary of top-performing teams and recent reviews.',
            },
            {
              key: 'aiBetaSignals',
              title: 'Experimental AI Promotion Readiness',
              desc: 'Include predictive internal mobility matches across leadership cohorts.',
            },
          ].map((item) => {
            const on = notifPrefs[item.key];
            return (
              <div
                key={item.key}
                className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onClick={() => togglePref(item.key)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    on ? 'bg-blue-600' : 'bg-slate-200'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                      on ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </ChartCard>

      {/* Data Snapshot & Deployment Info */}
      <ChartCard
        title="Dataset & Vercel + Render Deployment"
        subtitle="Export the current directory snapshot or review frontend/backend connection"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5 text-xs text-slate-600">
            <p className="flex items-center gap-2">
              <Database className="h-4 w-4 text-blue-600" />
              <span>
                <strong className="text-slate-900">{ORG_KPIS.totalEmployees} total employees</strong>{' '}
                · {DEPARTMENTS.length} departments · {employees.length} detailed profiles
              </span>
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>
                Frontend on Vercel (<code className="font-mono text-[11px]">frontend/</code>) ·
                Backend API on Render (<code className="font-mono text-[11px]">backend/</code>)
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportSampleJson}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition-colors shrink-0"
          >
            <Download className="h-4 w-4 text-blue-600" />
            Export Snapshot JSON
          </button>
        </div>
      </ChartCard>
    </div>
  );
}
