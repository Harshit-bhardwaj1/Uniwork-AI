import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Layers,
  TrendingUp,
  Sparkles,
  Settings,
  Menu,
  X,
  Search,
  Bell,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  Database,
  LogOut,
} from 'lucide-react';
import { ORGANIZATION, ORG_KPIS, SKILL_GAP_ALERTS } from '../../data/workforceData';
import { useAuth } from '../../context/AuthContext';
import { useWorkforce } from '../../context/WorkforceContext';
import { EmployeeAvatar } from '../ui/EmployeeAvatar';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/employees', label: 'Employees', icon: Users },
  { to: '/skills', label: 'Skills & Competency', icon: Layers },
  { to: '/performance', label: 'Performance & Engagement', icon: TrendingUp },
  { to: '/ai-insights', label: 'AI Insights', icon: Sparkles, badge: 'AI' },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const getPageMeta = (employeeCount) => ({
  '/': {
    title: 'Executive Dashboard',
    subtitle: `${ORGANIZATION.name} · ${ORGANIZATION.periodLabel}`,
  },
  '/employees': {
    title: 'Employee Intelligence',
    subtitle: `Directory of active profiles (${employeeCount} profiles · ${ORG_KPIS.totalEmployees} org headcount)`,
  },
  '/skills': {
    title: 'Skills & Competency Mapping',
    subtitle: 'Organizational proficiency, heatmaps, and target benchmarks',
  },
  '/performance': {
    title: 'Performance & Engagement',
    subtitle: 'Department trends, score distributions, and retention health',
  },
  '/ai-insights': {
    title: 'AI Workforce Intelligence',
    subtitle: 'Recommendations, Skill Gap Analyzer, and HR Copilot',
  },
  '/settings': {
    title: 'Workspace Settings',
    subtitle: 'Demo configuration, AI engine status, and deployment info',
  },
});

export function UniWorkLogo({ compact = false }) {
  return (
    <div className="group flex items-center gap-3">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-[0_6px_16px_-4px_rgba(37,99,235,0.45)] ring-1 ring-white/20 transition-transform duration-200 group-hover:scale-[1.04]">
        <svg viewBox="0 0 40 40" className="h-10 w-10 rounded-xl" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="uniworkBg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#0F172A" />
              <stop offset="55%" stopColor="#1E3A8A" />
              <stop offset="100%" stopColor="#2563EB" />
            </linearGradient>
            <linearGradient id="uniworkStroke" x1="11" y1="12" x2="29" y2="30" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#93C5FD" />
            </linearGradient>
          </defs>
          <rect width="40" height="40" rx="11" fill="url(#uniworkBg)" />
          <rect
            x="0.75"
            y="0.75"
            width="38.5"
            height="38.5"
            rx="10.25"
            stroke="white"
            strokeOpacity="0.18"
            strokeWidth="1.5"
          />
          <path
            d="M11.5 13V21.5C11.5 26.1944 15.3056 30 20 30C24.6944 30 28.5 26.1944 28.5 21.5V16.5"
            stroke="url(#uniworkStroke)"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <circle cx="20" cy="20" r="2.75" fill="#60A5FA" />
          <path
            d="M28.5 7.5L29.55 10.45L32.5 11.5L29.55 12.55L28.5 15.5L27.45 12.55L24.5 11.5L27.45 10.45L28.5 7.5Z"
            fill="#BFDBFE"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-none">
          <div className="flex items-center gap-1.5">
            <span className="text-[16px] font-extrabold tracking-[-0.025em] text-slate-900">
              UniWork
            </span>
            <span className="inline-flex items-center rounded-md bg-gradient-to-r from-blue-600 to-indigo-600 px-1.5 py-[3px] text-[10px] font-bold tracking-wider text-white shadow-xs">
              AI
            </span>
          </div>
          <span className="mt-1 block text-[9.5px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Workforce Intel
          </span>
        </div>
      )}
    </div>
  );
}

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [readNotifs, setReadNotifs] = useState(false);
  const notifRef = useRef(null);
  const searchInputRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { employees } = useWorkforce();

  const currentUser = user || ORGANIZATION.hrAdmin;
  const pageMeta = getPageMeta(employees.length);
  const meta = pageMeta[location.pathname] || pageMeta['/'];

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  // Keyboard shortcut Cmd/Ctrl + K for quick search
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  // Click outside notifications
  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filteredEmployees = searchTerm.trim()
    ? employees.filter(
        (e) =>
          e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
          e.designation.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 5)
    : employees.slice(0, 4);

  const filteredPages = searchTerm.trim()
    ? NAV_ITEMS.filter((n) =>
        n.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : NAV_ITEMS;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white border-r border-slate-200">
      {/* Brand header */}
      <div className="flex h-16 items-center justify-between px-5 border-b border-slate-100">
        <NavLink to="/" className="focus:outline-none">
          <UniWorkLogo />
        </NavLink>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Primary Navigation">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Platform
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon, end, badge }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `group flex items-center justify-between rounded-xl px-3 py-2.5 text-[13.5px] font-medium transition-all ${
                isActive
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                      isActive
                        ? 'text-blue-400'
                        : 'text-slate-400 group-hover:text-slate-700'
                    }`}
                    strokeWidth={2}
                  />
                  <span className="truncate">{label}</span>
                </span>
                {badge && (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold tracking-wide ${
                      isActive
                        ? 'bg-blue-500/20 text-blue-200'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}

        {/* Quick AI Copilot CTA inside sidebar */}
        <div className="mt-6 rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50/90 to-slate-50 p-3.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-800">
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            HR Intelligence Copilot
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">
            Ask instant questions about skills, attrition risk, and team health.
          </p>
          <button
            type="button"
            onClick={() => navigate('/ai-insights?tab=copilot')}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
          >
            Open Copilot
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </nav>

      {/* Footer org + user */}
      <div className="border-t border-slate-100 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 border border-slate-200/70">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600">
            <Database className="h-3.5 w-3.5 text-blue-600" />
            {ORGANIZATION.dataMode}
          </span>
          <span className="text-[11px] font-semibold text-slate-800 tabular-nums">
            {ORG_KPIS.totalEmployees} ppl
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <EmployeeAvatar
              src={currentUser.avatar}
              alt={currentUser.name}
              initials={currentUser.initials}
              colorClass="from-slate-800 to-blue-700"
              size="sm"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-slate-900">
                {currentUser.name}
              </p>
              <p className="truncate text-[11px] text-slate-500">
                {currentUser.role}
              </p>
            </div>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            title="Sign out"
            aria-label="Sign out"
            className="shrink-0 rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/85 px-4 sm:px-6 lg:px-8 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-base sm:text-lg font-semibold tracking-tight text-slate-900">
                {meta.title}
              </h1>
              <p className="hidden sm:block truncate text-xs text-slate-500">
                {meta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Quick Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 hover:border-slate-300 hover:bg-white transition-colors"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Search people, pages...</span>
              <kbd className="hidden md:inline-flex items-center rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                ⌘K
              </kbd>
            </button>

            {/* Demo Mode Indicator */}
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse-dot" />
              Demo Mode
            </span>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors"
                aria-label="Workforce alerts"
              >
                <Bell className="h-4 w-4" />
                {!readNotifs && (
                  <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                )}
              </button>

              {notifOpen && (
                <div className="animate-fade-in absolute right-0 mt-2 w-80 max-w-[90vw] rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-40">
                  <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100">
                    <span className="text-xs font-semibold text-slate-900">
                      AI Alerts & Signals
                    </span>
                    <button
                      type="button"
                      onClick={() => setReadNotifs(true)}
                      className="text-[11px] font-medium text-blue-600 hover:text-blue-700"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {SKILL_GAP_ALERTS.slice(0, 3).map((alert) => (
                      <button
                        key={alert.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          navigate('/ai-insights');
                        }}
                        className="flex w-full items-start gap-2.5 px-3 py-2.5 text-left hover:bg-slate-50 rounded-lg transition-colors"
                      >
                        <AlertTriangle
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            alert.severity === 'High'
                              ? 'text-amber-500'
                              : 'text-blue-500'
                          }`}
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-slate-800">
                            {alert.skill} gap (−{alert.gap}%)
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {alert.department} · {alert.affected}
                          </p>
                        </div>
                      </button>
                    ))}
                    <div className="flex items-center gap-2 px-3 py-2.5 text-[11px] text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      Q4 Pulse Survey completed at 93% response rate
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page body */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      {/* Global Command Search Modal */}
      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px]"
            onClick={() => setSearchOpen(false)}
          />
          <div className="animate-fade-in relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden">
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3">
              <Search className="h-4 w-4 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Jump to a page, employee, or department..."
                className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="rounded-md border border-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 hover:bg-slate-50"
              >
                ESC
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto p-2 space-y-2">
              {filteredPages.length > 0 && (
                <div>
                  <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Pages
                  </p>
                  {filteredPages.map(({ to, label, icon: Icon }) => (
                    <button
                      key={to}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchTerm('');
                        navigate(to);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
                    >
                      <Icon className="h-4 w-4 text-slate-400" />
                      {label}
                    </button>
                  ))}
                </div>
              )}
              {filteredEmployees.length > 0 && (
                <div>
                  <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Employees
                  </p>
                  {filteredEmployees.map((emp) => (
                    <button
                      key={emp.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchTerm('');
                        navigate(`/employees?selected=${emp.id}`);
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 hover:bg-slate-100"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <EmployeeAvatar
                          initials={emp.initials}
                          colorClass={emp.avatarColor}
                          size="sm"
                        />
                        <div className="text-left min-w-0">
                          <p className="truncate text-sm font-medium text-slate-900">
                            {emp.name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {emp.designation} · {emp.department}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-blue-600 tabular-nums shrink-0">
                        {emp.performanceScore}%
                      </span>
                    </button>
                  ))}
                </div>
              )}
              {filteredPages.length === 0 && filteredEmployees.length === 0 && (
                <p className="py-8 text-center text-xs text-slate-400">
                  No matches found for “{searchTerm}”
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
