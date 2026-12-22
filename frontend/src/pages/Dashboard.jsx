import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  TrendingUp,
  Heart,
  Sparkles,
  ArrowRight,
  AlertTriangle,
  Activity,
  Award,
  MessageSquare,
  FileCheck2,
  GraduationCap,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  ORG_KPIS,
  DEPARTMENTS,
  MONTHLY_TRENDS,
  DEPARTMENT_SKILL_STACK,
  AI_INSIGHTS,
  SKILL_GAP_ALERTS,
  RECENT_ACTIVITIES,
} from '../data/workforceData';
import { KpiCard } from '../components/ui/KpiCard';
import { ChartCard } from '../components/ui/ChartCard';
import { Badge, SeverityBadge } from '../components/ui/Badge';
import { WelcomeOverlay, hasSeenWelcome } from '../components/ui/WelcomeOverlay';

const ACTIVITY_ICON = {
  review: { icon: FileCheck2, bg: 'bg-blue-50 text-blue-600' },
  ai: { icon: Sparkles, bg: 'bg-indigo-50 text-indigo-600' },
  learning: { icon: GraduationCap, bg: 'bg-teal-50 text-teal-600' },
  pulse: { icon: MessageSquare, bg: 'bg-amber-50 text-amber-600' },
  achievement: { icon: Award, bg: 'bg-emerald-50 text-emerald-600' },
};

function CustomTooltip({ active, payload, label, suffix = '%' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg text-xs">
      {label && <p className="mb-1.5 font-semibold text-slate-900">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry) => (
          <div key={entry.name} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color || entry.fill }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-slate-900 tabular-nums">
              {entry.value}
              {suffix}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Dashboard() {
  const navigate = useNavigate();
  const [range, setRange] = useState('12M');
  const [showWelcome, setShowWelcome] = useState(() => !hasSeenWelcome());

  const trendData = range === '6M' ? MONTHLY_TRENDS.slice(-6) : MONTHLY_TRENDS;
  const topDepartments = [...DEPARTMENTS]
    .sort((a, b) => b.avgPerformance - a.avgPerformance)
    .slice(0, 4);

  return (
    <div className="animate-fade-in space-y-6">
      {showWelcome && (
        <WelcomeOverlay onComplete={() => setShowWelcome(false)} />
      )}
      {/* Executive Welcome Bar */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-900 to-blue-950 p-6 sm:p-7 text-white shadow-sm">
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/15 px-3 py-1 text-[11px] font-medium text-blue-200">
              <Sparkles className="h-3.5 w-3.5 text-blue-300" />
              AI Workforce Intelligence · Q4 Executive Brief
            </div>
            <h2 className="mt-3 text-xl sm:text-2xl font-semibold tracking-tight text-white">
              Workforce health is strong — focus Q1 on Cloud upskilling &amp; Support engagement.
            </h2>
            <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
              Average performance climbed +5 pts since January to {ORG_KPIS.avgPerformance}%, while{' '}
              {SKILL_GAP_ALERTS.length} active competency alerts and 1 engagement risk signal need attention.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate('/ai-insights?tab=copilot')}
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-blue-500 transition-colors"
            >
              <Sparkles className="h-4 w-4" />
              Ask HR Copilot
            </button>
            <button
              type="button"
              onClick={() => navigate('/ai-insights?tab=gap')}
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/15 transition-colors backdrop-blur-sm"
            >
              Skill Gap Analyzer
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Employees"
          value={ORG_KPIS.totalEmployees}
          subtext={`${DEPARTMENTS.length} departments · ${ORG_KPIS.openRoles} open roles`}
          trend="+4.2% YoY"
          trendPositive
          icon={Users}
          iconBg="bg-blue-50 text-blue-600"
          onClick={() => navigate('/employees')}
        />
        <KpiCard
          label="Active Employees"
          value={ORG_KPIS.activeEmployees}
          subtext={`${ORG_KPIS.onLeave} on leave · ${ORG_KPIS.probation} probation`}
          trend={`${ORG_KPIS.activeRate}% active`}
          trendPositive
          icon={UserCheck}
          iconBg="bg-emerald-50 text-emerald-600"
          onClick={() => navigate('/employees?status=Active')}
        />
        <KpiCard
          label="Average Performance"
          value={`${ORG_KPIS.avgPerformance}%`}
          subtext={`Top: Engineering (${topDepartments[0].avgPerformance}%)`}
          trend="+5.0 pts"
          trendPositive
          icon={TrendingUp}
          iconBg="bg-indigo-50 text-indigo-600"
          onClick={() => navigate('/performance')}
        />
        <KpiCard
          label="Employee Engagement"
          value={`${ORG_KPIS.avgEngagement}%`}
          subtext="Watch: Support (67%)"
          trend="+4.0 pts"
          trendPositive
          icon={Heart}
          iconBg="bg-amber-50 text-amber-600"
          onClick={() => navigate('/performance')}
        />
      </div>

      {/* Row 1 Charts: Performance Trends + Department Distribution */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <ChartCard
          className="xl:col-span-8"
          title="Monthly Workforce Performance Trends"
          subtitle="Weighted company-wide performance score index"
          action={
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {['6M', '12M'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                    range === r
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          }
        >
          <div className="h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="perfGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[70, 92]}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="performance"
                  name="Performance"
                  stroke="#2563EB"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#perfGrad)"
                  activeDot={{ r: 5, fill: '#2563EB', stroke: '#fff', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="xl:col-span-4"
          title="Department Distribution"
          subtitle={`Headcount split across ${ORG_KPIS.totalEmployees} employees`}
        >
          <div className="flex flex-col items-center">
            <div className="h-[195px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={DEPARTMENTS}
                    dataKey="total"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={56}
                    outerRadius={84}
                    paddingAngle={2.5}
                    stroke="#ffffff"
                    strokeWidth={2}
                  >
                    {DEPARTMENTS.map((dept) => (
                      <Cell key={dept.id} fill={dept.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip suffix=" employees" />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 grid w-full grid-cols-2 gap-x-4 gap-y-2 text-xs">
              {DEPARTMENTS.map((dept) => (
                <div key={dept.id} className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-slate-600 truncate">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: dept.color }}
                    />
                    <span className="truncate">{dept.shortName}</span>
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums shrink-0">
                    {dept.total}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Row 2 Charts: Engagement Trends + Skills Distribution Across Departments */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <ChartCard
          className="xl:col-span-5"
          title="Employee Engagement Trends"
          subtitle="Monthly engagement vs overall satisfaction pulse"
        >
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[68, 86]}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                />
                <Line
                  type="monotone"
                  dataKey="engagement"
                  name="Engagement"
                  stroke="#0D9488"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="satisfaction"
                  name="Satisfaction"
                  stroke="#4F46E5"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="xl:col-span-7"
          title="Skills Distribution Across Departments"
          subtitle="Average proficiency in technical, soft, and cloud competencies"
          action={
            <button
              type="button"
              onClick={() => navigate('/skills')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Full Matrix
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
        >
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={DEPARTMENT_SKILL_STACK}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="department"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }}
                />
                <Bar dataKey="technical" name="Technical" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={22} />
                <Bar dataKey="soft" name="Soft Skills" fill="#0D9488" radius={[4, 4, 0, 0]} maxBarSize={22} />
                <Bar dataKey="cloud" name="Cloud Readiness" fill="#94A3B8" radius={[4, 4, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Row 3: AI Insights + Skill Gap Alerts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <ChartCard
          className="xl:col-span-7"
          title="AI-Generated Workforce Insights"
          subtitle="Actionable patterns surfaced from performance, pulse, and skill data"
          action={
            <div className="flex items-center gap-2">
              <Badge variant="blue">Demo AI</Badge>
              <button
                type="button"
                onClick={() => navigate('/ai-insights')}
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                View All
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          }
        >
          <div className="space-y-3">
            {AI_INSIGHTS.slice(0, 3).map((insight) => (
              <div
                key={insight.id}
                onClick={() => navigate('/ai-insights')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && navigate('/ai-insights')}
                className="group rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 hover:border-blue-200 hover:bg-blue-50/30 transition-all cursor-pointer"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <SeverityBadge severity={insight.severity} />
                    <span className="text-[11px] font-medium text-slate-500">
                      {insight.department} · {insight.category}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-blue-600 tabular-nums">
                    {insight.confidence}% confidence
                  </span>
                </div>
                <h4 className="mt-2 text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                  {insight.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {insight.summary}
                </p>
              </div>
            ))}
          </div>
        </ChartCard>

        <ChartCard
          className="xl:col-span-5"
          title="Skill Gap Alerts"
          subtitle="Largest current-vs-required competency deficits"
          action={
            <button
              type="button"
              onClick={() => navigate('/ai-insights?tab=gap')}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
            >
              Analyze
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          }
        >
          <div className="space-y-4">
            {SKILL_GAP_ALERTS.map((alert) => (
              <div
                key={alert.id}
                className="rounded-xl border border-slate-200/70 bg-white p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <AlertTriangle
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        alert.severity === 'High' ? 'text-amber-500' : 'text-blue-500'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">
                        {alert.skill}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {alert.department} · {alert.affected}
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 tabular-nums shrink-0">
                    −{alert.gap}% gap
                  </span>
                </div>
                <div className="mt-3 space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-500 tabular-nums">
                    <span>Current: {alert.current}%</span>
                    <span>Target: {alert.target}%</span>
                  </div>
                  <div className="relative h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{ width: `${alert.current}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-900"
                      style={{ left: `${alert.target}%` }}
                      title={`Target: ${alert.target}%`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Row 4: Top Performing Departments + Recent Activities */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <ChartCard
          className="xl:col-span-6"
          title="Top-Performing Departments"
          subtitle="Ranked by average quarterly performance score"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-2.5 pr-3">Department</th>
                  <th className="pb-2.5 px-3 text-right">Headcount</th>
                  <th className="pb-2.5 px-3 text-right">Performance</th>
                  <th className="pb-2.5 px-3 text-right">Engagement</th>
                  <th className="pb-2.5 pl-3 text-right">Retention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topDepartments.map((dept, idx) => (
                  <tr key={dept.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[11px] font-semibold text-slate-600 tabular-nums">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-slate-900">{dept.name}</p>
                          <p className="text-[11px] text-slate-400">Lead: {dept.lead}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-slate-700 tabular-nums">
                      {dept.total}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="inline-flex rounded-md bg-blue-50 px-2 py-0.5 font-semibold text-blue-700 tabular-nums">
                        {dept.avgPerformance}%
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-medium text-slate-700 tabular-nums">
                      {dept.avgEngagement}%
                    </td>
                    <td className="py-3 pl-3 text-right font-medium text-emerald-700 tabular-nums">
                      {dept.retentionRate}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>

        <ChartCard
          className="xl:col-span-6"
          title="Recent Employee Activities"
          subtitle="Latest reviews, AI alerts, learning milestones, and pulse updates"
          action={<Activity className="h-4 w-4 text-slate-400" />}
        >
          <div className="divide-y divide-slate-100">
            {RECENT_ACTIVITIES.map((act) => {
              const cfg = ACTIVITY_ICON[act.type] || ACTIVITY_ICON.review;
              const Icon = cfg.icon;
              return (
                <div key={act.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                  <div
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${cfg.bg}`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs leading-relaxed text-slate-700">
                      <span className="font-semibold text-slate-900">{act.actor}</span>{' '}
                      {act.action}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                      <span>{act.department}</span>
                      <span>·</span>
                      <span>{act.time}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
