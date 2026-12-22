import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Mail,
  MapPin,
  Briefcase,
  Award,
  Sparkles,
  ArrowRight,
  UserCheck,
  Calendar,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmployeeAvatar } from '../ui/EmployeeAvatar';
import { Badge, StatusBadge } from '../ui/Badge';

export function EmployeeDrawer({ employee, onClose, onEdit, onDelete }) {
  const navigate = useNavigate();
  const scrollBodyRef = useRef(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!employee) return;
    setConfirmDelete(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [employee, onClose]);

  if (!employee) return null;

  const handleAnalyzeGap = () => {
    onClose();
    navigate(`/ai-insights?tab=gap&employee=${employee.id}`);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`${employee.name} profile`}
    >
      <div
        className="fixed inset-0 bg-slate-900/35 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />
      <aside className="animate-slide-in-right relative z-10 flex h-[100dvh] w-full max-w-lg flex-col bg-white shadow-2xl border-l border-slate-200">
        {/* Top bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Employee Intelligence Profile
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            aria-label="Close profile drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable content */}
        <div
          ref={scrollBodyRef}
          className="flex-1 overflow-y-auto overscroll-contain px-6 py-6 space-y-6"
        >
          {/* Header identity */}
          <div className="flex items-start gap-4">
            <EmployeeAvatar
              initials={employee.initials}
              colorClass={employee.avatarColor}
              size="xl"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold text-slate-900 truncate">
                  {employee.name}
                </h2>
                <StatusBadge status={employee.status} />
              </div>
              <p className="mt-0.5 text-sm font-medium text-blue-600">
                {employee.designation}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Briefcase className="h-3.5 w-3.5" />
                  {employee.department}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {employee.location}
                </span>
              </div>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-slate-600">{employee.bio}</p>

          {/* Metrics strip */}
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[11px] font-medium text-slate-500">Performance</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
                {employee.performanceScore}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[11px] font-medium text-slate-500">Engagement</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
                {employee.engagementScore}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <p className="text-[11px] font-medium text-slate-500">Attendance</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
                {employee.attendanceRate}%
              </p>
            </div>
          </div>

          {/* Meta details */}
          <div className="rounded-xl border border-slate-200 divide-y divide-slate-100 text-sm">
            <div className="flex items-center justify-between px-4 py-2.5">
              <span className="inline-flex items-center gap-2 text-slate-500">
                <Mail className="h-4 w-4 text-slate-400" />
                Email
              </span>
              <span className="font-medium text-slate-800 text-xs">{employee.email}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-2.5">
              <span className="inline-flex items-center gap-2 text-slate-500">
                <UserCheck className="h-4 w-4 text-slate-400" />
                Reports To
              </span>
              <span className="font-medium text-slate-800">{employee.manager}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-2.5">
              <span className="inline-flex items-center gap-2 text-slate-500">
                <Calendar className="h-4 w-4 text-slate-400" />
                Experience / Tenure
              </span>
              <span className="font-medium text-slate-800 tabular-nums">
                {employee.experience} yrs ({employee.tenure} here)
              </span>
            </div>
          </div>

          {/* AI Recommendation */}
          <div className="rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50/90 to-indigo-50/50 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-700">
              <Sparkles className="h-4 w-4" />
              AI Development Recommendation
              <Badge variant="blue" className="ml-auto text-[10px] py-0">
                Demo AI
              </Badge>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">
              {employee.aiRecommendation}
            </p>
          </div>

          {/* Skills & Proficiency */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">
                Skill Proficiency
              </h3>
              <span className="text-xs text-slate-400">
                {employee.skills.length} mapped skills
              </span>
            </div>
            <div className="space-y-3">
              {employee.skills.map((skill) => {
                const barColor =
                  skill.level >= 85
                    ? 'bg-blue-600'
                    : skill.level >= 70
                    ? 'bg-teal-500'
                    : skill.level >= 55
                    ? 'bg-amber-500'
                    : 'bg-rose-500';
                return (
                  <div key={skill.name}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-slate-700 flex items-center gap-2">
                        {skill.name}
                        <span className="text-[10px] text-slate-400 font-normal">
                          {skill.category}
                        </span>
                      </span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {skill.level}%
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Highlights */}
          <div>
            <h3 className="mb-2.5 flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <Award className="h-4 w-4 text-blue-600" />
              Recent Impact Highlights
            </h3>
            <ul className="space-y-2">
              {employee.highlights.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-xs text-slate-700 leading-relaxed"
                >
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer action */}
        <div className="shrink-0 border-t border-slate-200 bg-slate-50 px-6 py-4 space-y-2.5">
          {confirmDelete && onDelete ? (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs">
              <span className="font-medium text-rose-800">
                Remove <strong>{employee.name}</strong>?
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onDelete(employee.id);
                    setConfirmDelete(false);
                  }}
                  className="rounded-lg bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-rose-700 cursor-pointer"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(employee)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
              )}
              {onDelete && !confirmDelete && (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              )}
              {!onEdit && !onDelete && (
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  Close
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={handleAnalyzeGap}
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 transition-colors cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Skill Gap
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>
    </div>,
    document.body
  );
}
