import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Sparkles,
  Target,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Send,
  RotateCcw,
  BookOpen,
  ArrowRight,
  Cpu,
  Clock,
  Info,
  Check,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  AI_INSIGHTS,
  TARGET_ROLES,
  COPILOT_SUGGESTIONS,
  ORG_KPIS,
} from '../data/workforceData';
import { useWorkforce } from '../context/WorkforceContext';
import { analyzeSkillGap, generateCopilotResponse } from '../utils/aiEngine';
import { Badge, SeverityBadge } from '../components/ui/Badge';
import { ChartCard } from '../components/ui/ChartCard';
import { EmployeeAvatar } from '../components/ui/EmployeeAvatar';
import { FormattedText } from '../components/ui/FormattedText';

function GapChartTooltip({ active, payload, label }) {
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

const TABS = [
  { id: 'insights', label: 'AI Workforce Insights', icon: Sparkles },
  { id: 'gap', label: 'Skill Gap Analyzer', icon: Target },
  { id: 'copilot', label: 'HR Intelligence Copilot', icon: MessageSquare },
];

export function AIInsights() {
  const { employees: EMPLOYEES } = useWorkforce();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = TABS.some((t) => t.id === searchParams.get('tab'))
    ? searchParams.get('tab')
    : 'insights';

  const [activeTab, setActiveTab] = useState(initialTab);

  // Sync tab when URL query changes (e.g. clicking sidebar "Open Copilot")
  useEffect(() => {
    const t = searchParams.get('tab');
    if (t && TABS.some((tab) => tab.id === t)) {
      setActiveTab(t);
    }
    const empParam = searchParams.get('employee');
    if (empParam && EMPLOYEES.some((e) => e.id === empParam)) {
      setSelectedEmpId(empParam);
    }
  }, [searchParams]);

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    const next = new URLSearchParams(searchParams);
    next.set('tab', tabId);
    setSearchParams(next, { replace: true });
  };

  // --- Tab A: Insights state ---
  const [severityFilter, setSeverityFilter] = useState('All');
  const [plannedIds, setPlannedIds] = useState([]);

  const filteredInsights = useMemo(() => {
    if (severityFilter === 'All') return AI_INSIGHTS;
    return AI_INSIGHTS.filter((i) => i.severity === severityFilter);
  }, [severityFilter]);

  const togglePlanned = (id) => {
    setPlannedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // --- Tab B: Skill Gap Analyzer state ---
  const [selectedEmpId, setSelectedEmpId] = useState(
    searchParams.get('employee') && EMPLOYEES.some((e) => e.id === searchParams.get('employee'))
      ? searchParams.get('employee')
      : 'emp-02' // Nadia Patel default for compelling demo!
  );
  const [selectedRoleId, setSelectedRoleId] = useState('staff-engineer');

  const selectedEmployee = useMemo(
    () => EMPLOYEES.find((e) => e.id === selectedEmpId) || EMPLOYEES[0],
    [EMPLOYEES, selectedEmpId]
  );
  const selectedRole = useMemo(
    () => TARGET_ROLES.find((r) => r.id === selectedRoleId) || TARGET_ROLES[0],
    [selectedRoleId]
  );

  const gapAnalysis = useMemo(
    () => analyzeSkillGap(selectedEmployee, selectedRole),
    [selectedEmployee, selectedRole]
  );

  // --- Tab C: HR Intelligence Copilot state ---
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      structured: {
        title: 'UniWork AI Copilot Ready',
        mode: 'Demo AI Response',
        summary: `I have context on **${ORG_KPIS.totalEmployees} employees** across **6 departments** (${ORG_KPIS.activeEmployees} active, **${ORG_KPIS.avgPerformance}% avg performance**, **${ORG_KPIS.avgEngagement}% engagement**).`,
        highlights: [
          'Ask about top-performing teams, attrition risk, or critical skill gaps',
          'Lookup any employee profile (e.g., “Tell me about Nadia Patel”)',
          'All answers are transparently generated from the local demo dataset',
        ],
        recommendation: 'Select a suggested prompt below or type your own workforce question.',
        citations: ['FY26 Q4 Demo Dataset'],
      },
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isTyping]);

  const sendPrompt = (promptText) => {
    const clean = promptText.trim();
    if (!clean || isTyping) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: clean,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    // Subtle simulated latency for demo realism
    window.setTimeout(() => {
      const response = generateCopilotResponse(clean, EMPLOYEES);
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          structured: response,
        },
      ]);
      setIsTyping(false);
    }, 450);
  };

  const askCopilotAboutInsight = (insight) => {
    switchTab('copilot');
    const prompt =
      insight.department === 'Customer Support'
        ? 'Which department needs improvement?'
        : insight.category === 'Skill Gap'
        ? 'What are the major skill gaps?'
        : `Tell me about ${insight.department}`;
    window.setTimeout(() => sendPrompt(prompt), 120);
  };

  const resetChat = () => {
    setMessages((prev) => prev.slice(0, 1));
    setInputValue('');
    setIsTyping(false);
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Transparency Banner + Mode Switcher */}
      <div className="flex flex-col gap-4 rounded-2xl border border-blue-200/80 bg-gradient-to-r from-blue-50 via-white to-indigo-50/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
            <Cpu className="h-4.5 w-4.5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900">
                UniWork AI Intelligence Engine
              </h2>
              <Badge variant="blue">Demo AI · Local Engine</Badge>
            </div>
            <p className="mt-0.5 text-xs text-slate-600">
              Insights, gap scores, and Copilot replies are computed deterministically from the
              sample dataset — no external API keys or hardcoded secrets in frontend code.
            </p>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-[11px] font-medium text-blue-700 shrink-0 self-start sm:self-center">
          <Info className="h-3.5 w-3.5" />
          Live LLM optional via server route
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => switchTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-all ${
                active
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-blue-400' : 'text-slate-400'}`} />
              {label}
            </button>
          );
        })}
      </div>

      {/* TAB A: AI WORKFORCE INSIGHTS */}
      {activeTab === 'insights' && (
        <div className="space-y-5 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', 'Critical', 'High', 'Medium', 'Positive'].map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverityFilter(sev)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                    severityFilter === sev
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500">
              {plannedIds.length} of {AI_INSIGHTS.length} recommendations added to Q1 action plan
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {filteredInsights.map((insight) => {
              const planned = plannedIds.includes(insight.id);
              return (
                <article
                  key={insight.id}
                  className={`card-surface flex flex-col justify-between p-5 transition-all ${
                    planned ? 'ring-2 ring-emerald-500/30 border-emerald-200' : ''
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <SeverityBadge severity={insight.severity} />
                        <Badge variant="neutral">{insight.category}</Badge>
                      </div>
                      <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 rounded-md px-2 py-0.5 tabular-nums">
                        {insight.confidence}% AI confidence
                      </span>
                    </div>

                    <h3 className="mt-3 text-base font-semibold text-slate-900 leading-snug">
                      {insight.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">
                      {insight.summary}
                    </p>

                    <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3.5 space-y-1.5">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        Recommended Action
                      </p>
                      <p className="text-xs leading-relaxed text-slate-800">
                        {insight.recommendation}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                      <span>
                        Metric: <strong className="text-slate-800">{insight.metric}</strong>
                      </span>
                      <span>
                        Impact: <strong className="text-slate-800">{insight.affectedCount} people</strong>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => togglePlanned(insight.id)}
                        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                          planned
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-900 text-white hover:bg-blue-600'
                        }`}
                      >
                        {planned ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            Added to Action Plan
                          </>
                        ) : (
                          'Add to Q1 Action Plan'
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => askCopilotAboutInsight(insight)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-blue-600" />
                        Ask Copilot
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB B: SKILL GAP ANALYZER */}
      {activeTab === 'gap' && gapAnalysis && (
        <div className="space-y-5 animate-fade-in">
          {/* Interactive Selectors */}
          <div className="card-surface p-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label
                  htmlFor="employee-select"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Select Employee
                </label>
                <select
                  id="employee-select"
                  value={selectedEmpId}
                  onChange={(e) => setSelectedEmpId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                >
                  {EMPLOYEES.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} — {emp.designation} ({emp.department})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="role-select"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Select Target Role
                </label>
                <select
                  id="role-select"
                  value={selectedRoleId}
                  onChange={(e) => setSelectedRoleId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                >
                  {TARGET_ROLES.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.title} ({role.department})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Summary KPI Banner */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="card-surface p-5 lg:col-span-5 flex flex-col justify-between">
              <div className="flex items-start gap-3.5">
                <EmployeeAvatar
                  initials={selectedEmployee.initials}
                  colorClass={selectedEmployee.avatarColor}
                  size="lg"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-slate-900">
                    {selectedEmployee.name}
                  </h3>
                  <p className="text-xs text-slate-500">{selectedEmployee.designation}</p>
                  <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-blue-700">
                    <span>Target:</span>
                    <ArrowRight className="h-3 w-3" />
                    <span className="font-semibold">{selectedRole.title}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4">
                <div className="rounded-xl bg-slate-50 p-3 text-center">
                  <p className="text-[11px] font-medium text-slate-500">Role Readiness</p>
                  <p className="mt-1 text-2xl font-bold text-emerald-600 tabular-nums">
                    {gapAnalysis.readinessScore}%
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50/70 p-3 text-center border border-amber-100">
                  <p className="text-[11px] font-medium text-amber-800">Skill Gap</p>
                  <p className="mt-1 text-2xl font-bold text-amber-600 tabular-nums">
                    {gapAnalysis.gapPercentage}%
                  </p>
                </div>
                <div className="rounded-xl bg-blue-50/70 p-3 text-center border border-blue-100">
                  <p className="text-[11px] font-medium text-blue-800">Est. Ramp</p>
                  <p className="mt-1 text-2xl font-bold text-blue-700 tabular-nums">
                    {gapAnalysis.estimatedWeeks}w
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-600">
                {selectedRole.summary}
              </p>
            </div>

            <ChartCard
              className="lg:col-span-7"
              title="Proficiency vs. Target Role Requirements"
              subtitle="Skill-by-skill benchmark comparison"
            >
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={gapAnalysis.comparisons}
                    layout="vertical"
                    margin={{ top: 4, right: 16, left: 20, bottom: 0 }}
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
                      dataKey="name"
                      width={132}
                      tick={{ fill: '#334155', fontSize: 11, fontWeight: 500 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<GapChartTooltip />} />
                    <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
                    <Bar
                      dataKey="currentLevel"
                      name="Employee Score"
                      fill="#2563EB"
                      radius={[0, 4, 4, 0]}
                      barSize={11}
                    />
                    <Bar
                      dataKey="requiredLevel"
                      name="Target Required"
                      fill="#0F172A"
                      radius={[0, 4, 4, 0]}
                      barSize={11}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          {/* Existing vs Missing Skills */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <ChartCard
              title="Existing Skills (Benchmark Met)"
              subtitle={`${gapAnalysis.existingSkills.length} of ${gapAnalysis.comparisons.length} role competencies already satisfied`}
              action={<CheckCircle2 className="h-4 w-4 text-emerald-500" />}
            >
              {gapAnalysis.existingSkills.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">
                  No target role competencies are fully met yet — ideal growth stretch assignment!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {gapAnalysis.existingSkills.map((skill) => (
                    <div
                      key={skill.name}
                      className="flex items-center justify-between rounded-xl border border-emerald-200/70 bg-emerald-50/40 px-4 py-3"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{skill.name}</p>
                        <p className="text-[11px] text-slate-500">{skill.category}</p>
                      </div>
                      <div className="text-right tabular-nums">
                        <p className="text-xs font-bold text-emerald-700">
                          {skill.currentLevel}%
                        </p>
                        <p className="text-[10px] text-slate-500">
                          req {skill.requiredLevel}%
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ChartCard>

            <ChartCard
              title="Missing & Developing Skills"
              subtitle={`${gapAnalysis.missingOrPartial.length} areas requiring targeted upskilling`}
              action={<AlertCircle className="h-4 w-4 text-amber-500" />}
            >
              {gapAnalysis.missingOrPartial.length === 0 ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
                  <strong>{selectedEmployee.name}</strong> meets every benchmark required for{' '}
                  <strong>{selectedRole.title}</strong>! Ready for immediate transition or mentorship scope.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {gapAnalysis.missingOrPartial.map((skill) => (
                    <div
                      key={skill.name}
                      className="flex items-center justify-between rounded-xl border border-amber-200/70 bg-amber-50/40 px-4 py-3"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-semibold text-slate-900">{skill.name}</p>
                          <Badge
                            variant={skill.status === 'Missing' ? 'rose' : 'amber'}
                            className="text-[10px] py-0 px-1.5"
                          >
                            {skill.status}
                          </Badge>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          Current: {skill.currentLevel}% → Target: {skill.requiredLevel}%
                        </p>
                      </div>
                      <span className="rounded-md bg-white border border-amber-200 px-2 py-0.5 text-xs font-bold text-amber-700 tabular-nums">
                        −{skill.deficit}%
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </ChartCard>
          </div>

          {/* Recommended Learning Roadmap */}
          <ChartCard
            title="AI-Recommended Learning Roadmap"
            subtitle={`Personalized development sequence for ${selectedEmployee.name} → ${selectedRole.title}`}
            action={<Badge variant="blue">Demo AI Plan</Badge>}
          >
            {gapAnalysis.roadmap.length === 0 ? (
              <p className="text-xs text-slate-600">
                No remediation steps needed — consider assigning peer mentoring or cross-team leadership initiatives.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {gapAnalysis.roadmap.map((item) => (
                  <div
                    key={item.name}
                    className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                          {item.step}
                        </span>
                        {item.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
                        <Clock className="h-3 w-3" />
                        {item.duration}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-700">{item.action}</p>
                    <div className="mt-auto pt-2 flex items-center justify-between border-t border-slate-200/70 text-[11px]">
                      <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
                        <BookOpen className="h-3.5 w-3.5 text-teal-600" />
                        {item.resource}
                      </span>
                      <SeverityBadge severity={item.priority} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ChartCard>
        </div>
      )}

      {/* TAB C: HR INTELLIGENCE COPILOT */}
      {activeTab === 'copilot' && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 animate-fade-in">
          {/* Chat Panel */}
          <div className="card-surface xl:col-span-8 flex flex-col h-[620px] overflow-hidden">
            {/* Chat header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 bg-slate-50/70">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-blue-400">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      HR Intelligence Copilot
                    </h3>
                    <Badge variant="blue" className="text-[10px] py-0">
                      Demo AI Response
                    </Badge>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Grounded in FY26 Q4 sample org data ({ORG_KPIS.totalEmployees} employees)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetChat}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              {messages.map((msg) =>
                msg.sender === 'user' ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[82%] rounded-2xl rounded-tr-sm bg-slate-900 px-4 py-2.5 text-sm text-white shadow-xs">
                      {msg.text}
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="flex items-start gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-100 mt-0.5">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    <div className="max-w-[88%] flex-1 rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-4 shadow-xs space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-xs font-semibold text-slate-900">
                          {msg.structured.title}
                        </h4>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
                          {msg.structured.mode}
                        </span>
                      </div>

                      <p className="text-xs sm:text-[13px] leading-relaxed text-slate-700">
                        <FormattedText text={msg.structured.summary} />
                      </p>

                      {msg.structured.highlights?.length > 0 && (
                        <ul className="space-y-1.5 rounded-xl bg-slate-50 p-3 border border-slate-100">
                          {msg.structured.highlights.map((bullet, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed"
                            >
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                              <span>
                                <FormattedText text={bullet} />
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {msg.structured.recommendation && (
                        <div className="rounded-xl border border-blue-100 bg-blue-50/60 px-3.5 py-2.5 text-xs text-slate-800 leading-relaxed">
                          <span className="font-semibold text-blue-800">Recommendation: </span>
                          <FormattedText text={msg.structured.recommendation} />
                        </div>
                      )}

                      {msg.structured.citations?.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-[10px] font-medium text-slate-400">Sources:</span>
                          {msg.structured.citations.map((src) => (
                            <span
                              key={src}
                              className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] text-slate-500"
                            >
                              {src}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )
              )}

              {isTyping && (
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
                    <Sparkles className="h-4 w-4" />
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse-dot" />
                    <span
                      className="h-2 w-2 rounded-full bg-blue-500 animate-pulse-dot"
                      style={{ animationDelay: '0.2s' }}
                    />
                    <span
                      className="h-2 w-2 rounded-full bg-blue-500 animate-pulse-dot"
                      style={{ animationDelay: '0.4s' }}
                    />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendPrompt(inputValue);
              }}
              className="border-t border-slate-200 bg-white p-3.5"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask about performance, skill gaps, departments, or employees..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
                />
                <button
                  type="submit"
                  disabled={!inputValue.trim() || isTyping}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white hover:bg-blue-600 disabled:opacity-40 disabled:hover:bg-slate-900 transition-colors"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>

          {/* Right Rail: Sample Questions & Context Card */}
          <div className="xl:col-span-4 space-y-5">
            <ChartCard
              title="Suggested Questions"
              subtitle="Click any prompt to test the Copilot"
            >
              <div className="space-y-2">
                {COPILOT_SUGGESTIONS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendPrompt(prompt)}
                    disabled={isTyping}
                    className="group flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 transition-all disabled:opacity-50"
                  >
                    <span>{prompt}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => sendPrompt('Tell me about Nadia Patel')}
                  disabled={isTyping}
                  className="group flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 transition-all disabled:opacity-50"
                >
                  <span>Tell me about Nadia Patel</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </ChartCard>

            <ChartCard
              title="AI Context Transparency"
              subtitle="How this prototype generates answers"
            >
              <ul className="space-y-2.5 text-xs text-slate-600">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">100% consistent metrics:</strong> answers
                    read straight from the shared workforce data store.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Zero secret keys exposed:</strong> runs
                    cleanly in browser demo mode on Vercel without API keys.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Info className="h-4 w-4 shrink-0 text-blue-500 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Production upgrade path:</strong> swap{' '}
                    <code className="rounded bg-slate-100 px-1 py-0.5 text-[11px] font-mono">
                      generateCopilotResponse()
                    </code>{' '}
                    with a Vercel Serverless Function calling your preferred LLM.
                  </span>
                </li>
              </ul>
            </ChartCard>
          </div>
        </div>
      )}
    </div>
  );
}
