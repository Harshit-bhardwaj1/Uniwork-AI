import React, { useState } from 'react';
import {
  TrendingUp,
  Heart,
  Smile,
  ShieldCheck,
  GraduationCap,
  Check,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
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
  PERFORMANCE_DISTRIBUTION,
  SATISFACTION_DRIVERS,
  DEVELOPMENT_OPPORTUNITIES,
} from '../data/workforceData';
import { KpiCard } from '../components/ui/KpiCard';
import { ChartCard } from '../components/ui/ChartCard';
import { SeverityBadge } from '../components/ui/Badge';

function PerfTooltip({ active, payload, label, suffix = '%' }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg text-xs">
      {label && <p className="mb-1.5 font-semibold text-slate-900">{label}</p>}
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 py-0.5">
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
  );
}

const TREND_SERIES = [
  { key: 'performance', label: 'Org Avg', color: '#0F172A' },
  { key: 'Engineering', label: 'Engineering', color: '#2563EB' },
  { key: 'Product', label: 'Product', color: '#4F46E5' },
  { key: 'Support', label: 'Support', color: '#F59E0B' },
];

export function Performance() {
  const [selectedSeries, setSelectedSeries] = useState([
    'performance',
    'Engineering',
    'Support',
  ]);
  const [endorsedIds, setEndorsedIds] = useState([]);

  const toggleSeries = (key) => {
    setSelectedSeries((prev) =>
      prev.includes(key)
        ? prev.length > 1
          ? prev.filter((k) => k !== key)
          : prev
        : [...prev, key]
    );
  };

  const toggleEndorse = (id) => {
    setEndorsedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const deptChartData = DEPARTMENTS.map((d) => ({
    name: d.shortName,
    Performance: d.avgPerformance,
    Engagement: d.avgEngagement,
    Satisfaction: d.satisfaction,
  }));

  const avgRetention = Math.round(
    DEPARTMENTS.reduce((sum, d) => sum + d.retentionRate * d.total, 0) /
      ORG_KPIS.totalEmployees
  );

  return (
    <div className="animate-fade-in space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Avg Performance Score"
          value={`${ORG_KPIS.avgPerformance}%`}
          subtext={`Weighted across ${ORG_KPIS.totalEmployees} employees`}
          trend="+5.0 pts YTD"
          trendPositive
          icon={TrendingUp}
          iconBg="bg-blue-50 text-blue-600"
        />
        <KpiCard
          label="Engagement Index"
          value={`${ORG_KPIS.avgEngagement}%`}
          subtext="93% Q4 pulse participation"
          trend="+4.0 pts YTD"
          trendPositive
          icon={Heart}
          iconBg="bg-teal-50 text-teal-600"
        />
        <KpiCard
          label="Employee Satisfaction"
          value={`${ORG_KPIS.avgSatisfaction}%`}
          subtext="Top driver: Manager Support (84%)"
          trend="+3.8 pts YTD"
          trendPositive
          icon={Smile}
          iconBg="bg-indigo-50 text-indigo-600"
        />
        <KpiCard
          label="Annualized Retention"
          value={`${avgRetention}%`}
          subtext="1 elevated risk dept (Support)"
          trend="93% avg"
          trendPositive
          icon={ShieldCheck}
          iconBg="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Department Comparison + Performance Distribution */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <ChartCard
          className="xl:col-span-7"
          title="Department-Wise Performance & Engagement"
          subtitle="Side-by-side comparison across all 6 business units"
        >
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={deptChartData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[50, 100]}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <Tooltip content={<PerfTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar dataKey="Performance" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={22} />
                <Bar dataKey="Engagement" fill="#0D9488" radius={[4, 4, 0, 0]} maxBarSize={22} />
                <Bar dataKey="Satisfaction" fill="#94A3B8" radius={[4, 4, 0, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="xl:col-span-5"
          title="Performance Distribution"
          subtitle={`Bell-curve distribution across ${ORG_KPIS.totalEmployees} employees`}
        >
          <div className="h-[195px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={PERFORMANCE_DISTRIBUTION}
                margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="shortBand"
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<PerfTooltip suffix=" employees" />} />
                <Bar dataKey="count" name="Employees" radius={[6, 6, 0, 0]} maxBarSize={44}>
                  {PERFORMANCE_DISTRIBUTION.map((entry) => (
                    <Cell key={entry.band} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 space-y-2 border-t border-slate-100 pt-3">
            {PERFORMANCE_DISTRIBUTION.map((item) => (
              <div key={item.band} className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-slate-600">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.band}
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {item.count}{' '}
                  <span className="font-normal text-slate-400">({item.share}%)</span>
                </span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Monthly Trend Comparator */}
      <ChartCard
        title="Monthly Performance Trends by Department"
        subtitle="Toggle series to compare Engineering momentum vs. Support recovery"
        action={
          <div className="flex flex-wrap gap-1.5">
            {TREND_SERIES.map((s) => {
              const active = selectedSeries.includes(s.key);
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => toggleSeries(s.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-all ${
                    active
                      ? 'border-slate-900 bg-slate-900 text-white'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: active ? '#ffffff' : s.color }}
                  />
                  {s.label}
                </button>
              );
            })}
          </div>
        }
      >
        <div className="h-[290px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={MONTHLY_TRENDS}
              margin={{ top: 10, right: 16, left: -16, bottom: 0 }}
            >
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
              <Tooltip content={<PerfTooltip />} />
              {TREND_SERIES.filter((s) => selectedSeries.includes(s.key)).map((s) => (
                <Line
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={s.key === 'performance' ? 2.8 : 2}
                  strokeDasharray={s.key === 'performance' ? '5 4' : undefined}
                  dot={false}
                  activeDot={{ r: 5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* Satisfaction Indicators + Development Opportunities */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <ChartCard
          className="xl:col-span-5"
          title="Satisfaction Indicators"
          subtitle="Pulse drivers vs. industry SaaS benchmark"
        >
          <div className="space-y-4">
            {SATISFACTION_DRIVERS.map((item) => {
              const positive = item.trend.startsWith('+');
              const delta = item.score - item.benchmark;
              return (
                <div key={item.driver}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-800">{item.driver}</span>
                    <div className="flex items-center gap-2 tabular-nums">
                      <span
                        className={`inline-flex items-center text-[11px] font-medium ${
                          positive ? 'text-emerald-600' : 'text-rose-600'
                        }`}
                      >
                        {positive ? (
                          <ArrowUpRight className="h-3 w-3" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3" />
                        )}
                        {item.trend}
                      </span>
                      <span className="font-bold text-slate-900">{item.score}%</span>
                    </div>
                  </div>
                  <div className="relative h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        delta >= 0 ? 'bg-blue-600' : delta >= -5 ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${item.score}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-900/70"
                      style={{ left: `${item.benchmark}%` }}
                      title={`Benchmark: ${item.benchmark}%`}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Benchmark: {item.benchmark}% ({delta >= 0 ? `+${delta}` : delta} pts)
                  </p>
                </div>
              );
            })}
          </div>
        </ChartCard>

        <ChartCard
          className="xl:col-span-7"
          title="Workforce Development Opportunities"
          subtitle="Recommended Q1 cohorts linked directly to pulse and skill signals"
          action={<GraduationCap className="h-4 w-4 text-blue-600" />}
        >
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {DEVELOPMENT_OPPORTUNITIES.map((opp) => {
              const endorsed = endorsedIds.includes(opp.id);
              const targetNum = parseInt(opp.targetCohort, 10) || 30;
              const pct = Math.min(100, Math.round((opp.enrolled / targetNum) * 100));
              return (
                <div
                  key={opp.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[11px] font-medium text-blue-700">
                        {opp.department}
                      </span>
                      <SeverityBadge severity={opp.priority} />
                    </div>
                    <h4 className="mt-1.5 text-sm font-semibold text-slate-900">
                      {opp.title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-600">{opp.impact}</p>
                    <p className="mt-2 text-[11px] text-slate-500">
                      {opp.targetCohort} · {opp.duration}
                    </p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/70 space-y-2.5">
                    <div>
                      <div className="flex justify-between text-[11px] text-slate-500 mb-1 tabular-nums">
                        <span>Enrollment Progress</span>
                        <span className="font-semibold text-slate-800">{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-200/80 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-teal-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleEndorse(opp.id)}
                      className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        endorsed
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-slate-900 text-white hover:bg-blue-600'
                      }`}
                    >
                      {endorsed ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          Approved for Q1 Budget
                        </>
                      ) : (
                        'Approve Q1 Cohort'
                      )}
                    </button>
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
