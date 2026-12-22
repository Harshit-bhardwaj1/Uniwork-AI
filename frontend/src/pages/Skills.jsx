import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  Target,
  AlertTriangle,
  Sparkles,
  ArrowRight,
  BarChart3,
  Radar as RadarIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  DEPARTMENTS,
  SKILL_BENCHMARKS,
  COMPETENCY_HEATMAP,
  DEPARTMENT_SKILL_STACK,
} from '../data/workforceData';
import { KpiCard } from '../components/ui/KpiCard';
import { ChartCard } from '../components/ui/ChartCard';
import { Badge, SeverityBadge } from '../components/ui/Badge';

const DEPT_NAMES = DEPARTMENTS.map((d) => d.name);

function getHeatmapCellStyle(score) {
  if (score >= 85) return 'bg-blue-600 text-white font-semibold';
  if (score >= 78) return 'bg-blue-100 text-blue-900 font-semibold';
  if (score >= 68) return 'bg-sky-50 text-sky-900 font-medium';
  if (score >= 56) return 'bg-amber-50 text-amber-900 font-medium';
  return 'bg-rose-100 text-rose-800 font-semibold';
}

function SkillTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg text-xs">
      <p className="mb-1.5 font-semibold text-slate-900">{label}</p>
      {payload.map((entry) => (
        <div key={entry.name} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-600">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: entry.color || entry.fill }}
            />
            {entry.name}
          </span>
          <span className="font-semibold text-slate-900 tabular-nums">{entry.value}%</span>
        </div>
      ))}
    </div>
  );
}

export function Skills() {
  const navigate = useNavigate();
  const [category, setCategory] = useState('All');
  const [chartType, setChartType] = useState('radar');
  const [selectedCell, setSelectedCell] = useState({
    skill: 'Cloud & DevOps',
    department: 'Engineering',
    score: 62,
    target: 80,
  });

  const filteredBenchmarks = useMemo(() => {
    if (category === 'All') return SKILL_BENCHMARKS;
    return SKILL_BENCHMARKS.filter((b) => b.category === category);
  }, [category]);

  const filteredHeatmap = useMemo(() => {
    if (category === 'All') return COMPETENCY_HEATMAP;
    return COMPETENCY_HEATMAP.filter((h) => h.category === category);
  }, [category]);

  const avgCurrent = Math.round(
    filteredBenchmarks.reduce((s, b) => s + b.current, 0) / filteredBenchmarks.length
  );
  const avgRequired = Math.round(
    filteredBenchmarks.reduce((s, b) => s + b.required, 0) / filteredBenchmarks.length
  );
  const highPriorityGaps = filteredBenchmarks.filter(
    (b) => b.required - b.current >= 15
  ).length;

  const radarData = filteredBenchmarks.map((b) => ({
    ...b,
    shortSkill: b.skill.split(' ').slice(0, 2).join(' '),
  }));

  return (
    <div className="animate-fade-in space-y-6">
      {/* Category Filter Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-xs self-start">
          {['All', 'Technical', 'Soft'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-4 py-1.5 text-xs font-semibold transition-all ${
                category === cat
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat === 'All' ? 'All Competencies' : `${cat} Skills`}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => navigate('/ai-insights?tab=gap')}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 transition-colors self-start sm:self-auto"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Open Employee Skill Gap Analyzer
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Mapped Competencies"
          value={filteredBenchmarks.length}
          subtext={`Across ${DEPARTMENTS.length} departments`}
          icon={Layers}
          iconBg="bg-blue-50 text-blue-600"
        />
        <KpiCard
          label="Current Proficiency"
          value={`${avgCurrent}%`}
          subtext={`vs ${avgRequired}% target benchmark`}
          trend={`−${Math.max(0, avgRequired - avgCurrent)}% gap`}
          trendPositive={avgRequired - avgCurrent <= 5}
          icon={Target}
          iconBg="bg-indigo-50 text-indigo-600"
        />
        <KpiCard
          label="Priority Skill Gaps"
          value={highPriorityGaps}
          subtext="Skills trailing target by 15%+ pts"
          trend="Needs action"
          trendPositive={false}
          icon={AlertTriangle}
          iconBg="bg-amber-50 text-amber-600"
        />
        <KpiCard
          label="Strongest Tech Dept"
          value="Engineering"
          subtext="87% avg technical skill score"
          trend="87%"
          trendPositive
          icon={Sparkles}
          iconBg="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Interactive Current vs Required + Department Skills */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <ChartCard
          className="xl:col-span-7"
          title="Current vs. Required Organizational Skills"
          subtitle="Interactive benchmark comparison across core competencies"
          action={
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setChartType('radar')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  chartType === 'radar'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <RadarIcon className="h-3.5 w-3.5" />
                Radar
              </button>
              <button
                type="button"
                onClick={() => setChartType('bar')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  chartType === 'bar'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Bar
              </button>
            </div>
          }
        >
          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'radar' ? (
                <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
                  <PolarGrid stroke="#CBD5E1" />
                  <PolarAngleAxis
                    dataKey="shortSkill"
                    tick={{ fill: '#334155', fontSize: 11, fontWeight: 500 }}
                  />
                  <PolarRadiusAxis
                    angle={30}
                    domain={[0, 100]}
                    tick={{ fill: '#94A3B8', fontSize: 10 }}
                  />
                  <Radar
                    name="Required Target"
                    dataKey="required"
                    stroke="#0F172A"
                    fill="#0F172A"
                    fillOpacity={0.08}
                    strokeWidth={2}
                    strokeDasharray="4 4"
                  />
                  <Radar
                    name="Current Proficiency"
                    dataKey="current"
                    stroke="#2563EB"
                    fill="#2563EB"
                    fillOpacity={0.28}
                    strokeWidth={2.5}
                  />
                  <Tooltip content={<SkillTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                </RadarChart>
              ) : (
                <BarChart
                  data={radarData}
                  margin={{ top: 10, right: 12, left: -16, bottom: 28 }}
                  barGap={4}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="shortSkill"
                    tick={{ fill: '#475569', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    angle={-20}
                    textAnchor="end"
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: '#64748B', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    unit="%"
                  />
                  <Tooltip content={<SkillTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }} />
                  <Bar
                    dataKey="current"
                    name="Current Proficiency"
                    fill="#2563EB"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={20}
                  />
                  <Bar
                    dataKey="required"
                    name="Required Target"
                    fill="#0F172A"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={20}
                  />
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          className="xl:col-span-5"
          title="Department Skill Profile"
          subtitle="Technical, soft, data & leadership proficiency averages"
        >
          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={DEPARTMENT_SKILL_STACK}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                barGap={3}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: '#64748B', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  unit="%"
                />
                <YAxis
                  type="category"
                  dataKey="department"
                  width={78}
                  tick={{ fill: '#334155', fontSize: 12, fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<SkillTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar dataKey="technical" name="Technical" fill="#2563EB" radius={[0, 4, 4, 0]} barSize={10} />
                <Bar dataKey="soft" name="Soft Skills" fill="#0D9488" radius={[0, 4, 4, 0]} barSize={10} />
                <Bar dataKey="leadership" name="Leadership" fill="#4F46E5" radius={[0, 4, 4, 0]} barSize={10} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Interactive Competency Heatmap */}
      <ChartCard
        title="Organizational Competency Heatmap"
        subtitle="Click any cell to inspect gap vs. target benchmark"
        action={
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-rose-100 border border-rose-200" />
              &lt;56%
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-amber-50 border border-amber-200" />
              56–67%
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-sky-50 border border-sky-200" />
              68–77%
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-blue-100 border border-blue-200" />
              78–84%
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-blue-600" />
              85%+
            </span>
          </div>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-separate border-spacing-1.5 text-xs">
            <thead>
              <tr>
                <th className="py-2 pr-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Competency
                </th>
                {DEPARTMENTS.map((dept) => (
                  <th
                    key={dept.id}
                    className="py-2 px-2 text-center text-[11px] font-semibold text-slate-600"
                  >
                    {dept.shortName}
                  </th>
                ))}
                <th className="py-2 pl-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Target
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredHeatmap.map((row) => (
                <tr key={row.skill}>
                  <td className="pr-3 py-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-800 whitespace-nowrap">
                        {row.skill}
                      </span>
                      <Badge
                        variant={row.category === 'Technical' ? 'blue' : 'teal'}
                        className="text-[10px] px-1.5 py-0"
                      >
                        {row.category === 'Technical' ? 'Tech' : 'Soft'}
                      </Badge>
                    </div>
                  </td>
                  {DEPT_NAMES.map((deptName) => {
                    const score = row.scores[deptName];
                    const isSelected =
                      selectedCell?.skill === row.skill &&
                      selectedCell?.department === deptName;
                    return (
                      <td key={deptName}>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedCell({
                              skill: row.skill,
                              department: deptName,
                              score,
                              target: row.target,
                            })
                          }
                          className={`w-full rounded-lg py-2.5 text-center text-xs tabular-nums transition-all ${getHeatmapCellStyle(
                            score
                          )} ${
                            isSelected
                              ? 'ring-2 ring-slate-900 ring-offset-1 scale-[1.03]'
                              : 'hover:opacity-90'
                          }`}
                        >
                          {score}%
                        </button>
                      </td>
                    );
                  })}
                  <td className="pl-2 text-center font-semibold text-slate-500 tabular-nums">
                    {row.target}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Selected Cell Inspector */}
        {selectedCell && (
          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Selected Competency Cell
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {selectedCell.department} · {selectedCell.skill}
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Current average is <strong className="tabular-nums">{selectedCell.score}%</strong>{' '}
                compared to <strong className="tabular-nums">{selectedCell.target}%</strong> target
                {selectedCell.score < selectedCell.target
                  ? ` (−${selectedCell.target - selectedCell.score}% gap to close).`
                  : ` (+${selectedCell.score - selectedCell.target}% above target benchmark).`}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <SeverityBadge
                severity={
                  selectedCell.score >= selectedCell.target
                    ? 'Positive'
                    : selectedCell.target - selectedCell.score >= 20
                    ? 'High'
                    : 'Medium'
                }
              />
              <button
                type="button"
                onClick={() => navigate('/ai-insights?tab=gap')}
                className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-600 transition-colors"
              >
                Build Plan
              </button>
            </div>
          </div>
        )}
      </ChartCard>

      {/* Skill Gap Identification List */}
      <ChartCard
        title="Skill Gap Identification Summary"
        subtitle="Prioritized competencies sorted by largest organizational deficit"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {[...filteredBenchmarks]
            .map((item) => ({ ...item, gap: item.required - item.current }))
            .sort((a, b) => b.gap - a.gap)
            .map((item) => (
              <div
                key={item.skill}
                className="rounded-xl border border-slate-200/80 p-4 hover:border-slate-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-slate-900">
                        {item.skill}
                      </h4>
                      <Badge variant={item.category === 'Technical' ? 'blue' : 'teal'}>
                        {item.category}
                      </Badge>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Affected: {item.affectedDepts}
                    </p>
                  </div>
                  <SeverityBadge severity={item.priority} />
                </div>
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-slate-600">
                      Current <strong className="text-slate-900">{item.current}%</strong>
                    </span>
                    <span className="text-slate-500">
                      Target <strong className="text-slate-800">{item.required}%</strong> ·{' '}
                      <span
                        className={
                          item.gap >= 15
                            ? 'font-semibold text-rose-600'
                            : 'font-semibold text-amber-600'
                        }
                      >
                        −{item.gap}% gap
                      </span>
                    </span>
                  </div>
                  <div className="relative h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        item.gap >= 18
                          ? 'bg-amber-500'
                          : item.gap >= 10
                          ? 'bg-blue-600'
                          : 'bg-emerald-500'
                      }`}
                      style={{ width: `${item.current}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-900"
                      style={{ left: `${item.required}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
        </div>
      </ChartCard>
    </div>
  );
}
