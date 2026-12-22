import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Plus, Trash2, Save, UserPlus } from 'lucide-react';
import { DEPARTMENTS } from '../../data/workforceData';

const STATUS_OPTIONS = ['Active', 'On Leave', 'Probation'];

const EMPTY_FORM = {
  name: '',
  email: '',
  designation: '',
  department: DEPARTMENTS[0].name,
  location: 'Bengaluru, IN',
  status: 'Active',
  experience: 3,
  tenure: '1.0 yrs',
  manager: 'Karan Sharma',
  performanceScore: 82,
  engagementScore: 80,
  attendanceRate: 97,
  bio: '',
  aiRecommendation: '',
  skills: [{ name: 'Domain Knowledge', level: 80, category: 'Technical' }],
};

export function EmployeeFormModal({ open, employee, onClose, onSave }) {
  const isEditing = Boolean(employee);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;

    if (employee) {
      setForm({
        name: employee.name || '',
        email: employee.email || '',
        designation: employee.designation || '',
        department: employee.department || DEPARTMENTS[0].name,
        location: employee.location || '',
        status: employee.status || 'Active',
        experience: employee.experience ?? 3,
        tenure: employee.tenure || '1.0 yrs',
        manager: employee.manager || '',
        performanceScore: employee.performanceScore ?? 80,
        engagementScore: employee.engagementScore ?? 78,
        attendanceRate: employee.attendanceRate ?? 96,
        bio: employee.bio || '',
        aiRecommendation: employee.aiRecommendation || '',
        skills: employee.skills?.length
          ? employee.skills.map((s) => ({ ...s }))
          : [{ name: 'Domain Knowledge', level: 78, category: 'Technical' }],
      });
    } else {
      setForm({
        ...EMPTY_FORM,
        skills: [{ name: 'Domain Knowledge', level: 80, category: 'Technical' }],
      });
    }
    setError('');

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, employee, onClose]);

  if (!open) return null;

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (error) setError('');
  };

  const updateSkill = (idx, key, value) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.map((s, i) => (i === idx ? { ...s, [key]: value } : s)),
    }));
  };

  const addSkillRow = () => {
    setForm((prev) => ({
      ...prev,
      skills: [...prev.skills, { name: '', level: 75, category: 'Technical' }],
    }));
  };

  const removeSkillRow = (idx) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== idx),
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    const cleanEmail = form.email.trim();
    const cleanRole = form.designation.trim();

    if (!cleanName) return setError('Employee name is required.');
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return setError('Please enter a valid work email address.');
    }
    if (!cleanRole) return setError('Designation / role is required.');

    const clamp = (v, min, max, fallback) => {
      const n = Number(v);
      if (!Number.isFinite(n)) return fallback;
      return Math.min(max, Math.max(min, Math.round(n)));
    };

    const cleanedSkills = form.skills
      .map((s) => ({
        name: s.name.trim(),
        level: clamp(s.level, 0, 100, 75),
        category: s.category === 'Soft' ? 'Soft' : 'Technical',
      }))
      .filter((s) => s.name.length > 0);

    const payload = {
      name: cleanName,
      email: cleanEmail,
      designation: cleanRole,
      department: form.department,
      location: form.location.trim() || 'Remote',
      status: form.status,
      experience: clamp(form.experience, 0, 50, 3),
      tenure: form.tenure.trim() || '1.0 yrs',
      manager: form.manager.trim() || 'Karan Sharma',
      performanceScore: clamp(form.performanceScore, 0, 100, 80),
      engagementScore: clamp(form.engagementScore, 0, 100, 78),
      attendanceRate: clamp(form.attendanceRate, 0, 100, 96),
      bio:
        form.bio.trim() ||
        `Drives core initiatives across ${form.department} as ${cleanRole}.`,
      aiRecommendation:
        form.aiRecommendation.trim() ||
        `Align Q1 development goals with ${form.department} competency targets.`,
      skills:
        cleanedSkills.length > 0
          ? cleanedSkills
          : [{ name: 'Domain Knowledge', level: 78, category: 'Technical' }],
    };

    onSave(payload);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit employee' : 'Add employee'}
    >
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <form
        onSubmit={handleSubmit}
        className="animate-fade-in relative z-10 flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              {isEditing ? <Save className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {isEditing ? 'Edit Employee Profile' : 'Add New Employee'}
              </h2>
              <p className="text-[11px] text-slate-500">
                Saved immediately to your workspace directory
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5 space-y-5 text-xs">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                placeholder="e.g., Rohan Verma"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Work Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setField('email', e.target.value)}
                placeholder="rohan.verma@unicommerce.ai"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                Designation / Role <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={form.designation}
                onChange={(e) => setField('designation', e.target.value)}
                placeholder="e.g., Senior Backend Engineer"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">Department</label>
              <select
                value={form.department}
                onChange={(e) => setField('department', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setField('location', e.target.value)}
                placeholder="Gurugram, IN"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">Status</label>
              <select
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700">Reports To</label>
              <input
                type="text"
                value={form.manager}
                onChange={(e) => setField('manager', e.target.value)}
                placeholder="Arjun Mehta"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Exp (yrs)</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={form.experience}
                  onChange={(e) => setField('experience', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-700">Tenure</label>
                <input
                  type="text"
                  value={form.tenure}
                  onChange={(e) => setField('tenure', e.target.value)}
                  placeholder="1.5 yrs"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Scores */}
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div>
              <label className="mb-1 block font-semibold text-slate-700">Performance %</label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.performanceScore}
                onChange={(e) => setField('performanceScore', e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700">Engagement %</label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.engagementScore}
                onChange={(e) => setField('engagementScore', e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700">Attendance %</label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.attendanceRate}
                onChange={(e) => setField('attendanceRate', e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Skills editor */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <span className="font-semibold text-slate-700">Skills &amp; Proficiency</span>
              <button
                type="button"
                onClick={addSkillRow}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                Add Skill
              </button>
            </div>
            <div className="space-y-2">
              {form.skills.map((skill, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={skill.name}
                    onChange={(e) => updateSkill(idx, 'name', e.target.value)}
                    placeholder="Skill name"
                    className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                  <select
                    value={skill.category}
                    onChange={(e) => updateSkill(idx, 'category', e.target.value)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none"
                  >
                    <option value="Technical">Technical</option>
                    <option value="Soft">Soft</option>
                  </select>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={skill.level}
                    onChange={(e) => updateSkill(idx, 'level', e.target.value)}
                    className="w-16 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-900 tabular-nums focus:border-blue-500 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeSkillRow(idx)}
                    disabled={form.skills.length <= 1}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
                    aria-label="Remove skill"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Bio & Recommendation */}
          <div className="space-y-3">
            <div>
              <label className="mb-1 block font-semibold text-slate-700">Short Bio</label>
              <textarea
                rows={2}
                value={form.bio}
                onChange={(e) => setField('bio', e.target.value)}
                placeholder="Brief summary of responsibilities and focus..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700">
                AI Development Recommendation
              </label>
              <textarea
                rows={2}
                value={form.aiRecommendation}
                onChange={(e) => setField('aiRecommendation', e.target.value)}
                placeholder="Optional coaching or upskilling recommendation..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 transition-colors cursor-pointer"
          >
            {isEditing ? <Save className="h-3.5 w-3.5" /> : <UserPlus className="h-3.5 w-3.5" />}
            {isEditing ? 'Save Changes' : 'Add Employee'}
          </button>
        </div>
      </form>
    </div>,
    document.body
  );
}
