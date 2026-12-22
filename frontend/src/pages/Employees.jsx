import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Search,
  LayoutGrid,
  List,
  SlidersHorizontal,
  ChevronRight,
  RotateCcw,
  UserPlus,
  Upload,
  Download,
  Check,
  DatabaseBackup,
} from 'lucide-react';
import { DEPARTMENTS, ORG_KPIS } from '../data/workforceData';
import { useWorkforce } from '../context/WorkforceContext';
import { exportEmployeesToCsv, downloadCsvFile } from '../utils/csv';
import { EmployeeAvatar } from '../components/ui/EmployeeAvatar';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { EmployeeDrawer } from '../components/employees/EmployeeDrawer';
import { EmployeeFormModal } from '../components/employees/EmployeeFormModal';
import { CsvImportModal } from '../components/employees/CsvImportModal';

export function Employees() {
  const {
    employees,
    syncMode,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    importEmployees,
    resetEmployees,
  } = useWorkforce();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All');
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get('status') || 'All'
  );
  const [sortBy, setSortBy] = useState('performance');
  const [viewMode, setViewMode] = useState('grid');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimerRef = useRef(null);

  const showToast = (msg) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 3000);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Keep drawer synced if employee record is updated or deleted
  useEffect(() => {
    if (!selectedEmployee) return;
    const latest = employees.find((e) => e.id === selectedEmployee.id);
    if (!latest) {
      setSelectedEmployee(null);
    } else if (latest !== selectedEmployee) {
      setSelectedEmployee(latest);
    }
  }, [employees, selectedEmployee]);

  // Open drawer automatically if redirected from global search (?selected=emp-xx)
  useEffect(() => {
    const selectedId = searchParams.get('selected');
    if (selectedId) {
      const found = employees.find((e) => e.id === selectedId);
      if (found) setSelectedEmployee(found);
    }
  }, [searchParams, employees]);

  const handleCloseDrawer = () => {
    setSelectedEmployee(null);
    if (searchParams.get('selected')) {
      const next = new URLSearchParams(searchParams);
      next.delete('selected');
      setSearchParams(next, { replace: true });
    }
  };

  const handleOpenAdd = () => {
    setEditingEmployee(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (emp) => {
    setEditingEmployee(emp);
    setFormModalOpen(true);
  };

  const handleSaveEmployee = async (payload) => {
    try {
      if (editingEmployee) {
        await updateEmployee(editingEmployee.id, payload);
        showToast(`Updated ${payload.name}`);
      } else {
        await addEmployee(payload);
        showToast(`Added ${payload.name} to directory`);
      }
      setFormModalOpen(false);
      setEditingEmployee(null);
    } catch (err) {
      showToast(err.message || 'Could not save employee');
    }
  };

  const handleDeleteEmployee = async (id) => {
    const target = employees.find((e) => e.id === id);
    try {
      await deleteEmployee(id);
      setSelectedEmployee(null);
      showToast(target ? `Deleted ${target.name}` : 'Employee removed');
    } catch (err) {
      showToast(err.message || 'Could not delete employee');
    }
  };

  const handleCsvImport = async (records, duplicateMode) => {
    try {
      const { added, updated, skipped } = await importEmployees(records, duplicateMode);
      setCsvModalOpen(false);
      const parts = [];
      if (added > 0) parts.push(`${added} added`);
      if (updated > 0) parts.push(`${updated} updated`);
      if (skipped > 0) parts.push(`${skipped} skipped`);
      showToast(`CSV import complete: ${parts.join(', ') || 'no changes'}`);
    } catch (err) {
      showToast(err.message || 'CSV import failed');
    }
  };

  const handleExportCsv = () => {
    downloadCsvFile('uniwork-employees.csv', exportEmployeesToCsv(filtered));
    showToast(`Exported ${filtered.length} employee${filtered.length === 1 ? '' : 's'} to CSV`);
  };

  const handleResetDefaults = async () => {
    await resetEmployees();
    setSelectedEmployee(null);
    showToast('Directory restored to default sample profiles');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return employees.filter((emp) => {
      const matchDept = department === 'All' || emp.department === department;
      const matchStatus = statusFilter === 'All' || emp.status === statusFilter;
      const matchQuery =
        !q ||
        emp.name.toLowerCase().includes(q) ||
        emp.designation.toLowerCase().includes(q) ||
        emp.department.toLowerCase().includes(q) ||
        emp.location.toLowerCase().includes(q) ||
        emp.skills.some((s) => s.name.toLowerCase().includes(q));
      return matchDept && matchStatus && matchQuery;
    }).sort((a, b) => {
      if (sortBy === 'performance') return b.performanceScore - a.performanceScore;
      if (sortBy === 'engagement') return b.engagementScore - a.engagementScore;
      if (sortBy === 'experience') return b.experience - a.experience;
      return a.name.localeCompare(b.name);
    });
  }, [employees, search, department, statusFilter, sortBy]);

  const avgFilteredPerf = filtered.length
    ? Math.round(
        filtered.reduce((s, e) => s + e.performanceScore, 0) / filtered.length
      )
    : 0;

  const hasActiveFilters =
    search.trim() !== '' || department !== 'All' || statusFilter !== 'All';

  const resetFilters = () => {
    setSearch('');
    setDepartment('All');
    setStatusFilter('All');
    setSortBy('performance');
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Feedback Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[70] inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xl"
        >
          <Check className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs text-slate-500">
            Create, edit, delete, or bulk-import employee profiles via CSV.
          </p>
          <Badge variant={syncMode === 'api' ? 'emerald' : 'neutral'} dot className="text-[10px]">
            {syncMode === 'api' ? 'Backend API Synced' : 'Local Demo Fallback'}
          </Badge>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetDefaults}
            title="Restore default 18 sample profiles"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <DatabaseBackup className="h-3.5 w-3.5" />
            Reset Data
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-slate-500" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => setCsvModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            Import CSV
          </button>
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-600 transition-colors cursor-pointer"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Add Employee
          </button>
        </div>
      </div>

      {/* Compact Header Summary Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="card-surface px-4 py-3.5">
          <p className="text-[11px] font-medium text-slate-500">Org Workforce</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
            {ORG_KPIS.totalEmployees}
          </p>
        </div>
        <div className="card-surface px-4 py-3.5">
          <p className="text-[11px] font-medium text-slate-500">Directory Profiles</p>
          <p className="mt-1 text-2xl font-semibold text-blue-600 tabular-nums">
            {employees.length}
          </p>
        </div>
        <div className="card-surface px-4 py-3.5">
          <p className="text-[11px] font-medium text-slate-500">Matching Filters</p>
          <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
            {filtered.length}
          </p>
        </div>
        <div className="card-surface px-4 py-3.5">
          <p className="text-[11px] font-medium text-slate-500">Avg Filtered Perf.</p>
          <p className="mt-1 text-2xl font-semibold text-emerald-600 tabular-nums">
            {avgFilteredPerf}%
          </p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="card-surface p-4 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, role, skill, or location..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              <span>Status:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                aria-label="Filter by status"
              >
                <option value="All">All</option>
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Probation">Probation</option>
              </select>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <span>Sort:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                aria-label="Sort employees"
              >
                <option value="performance">Highest Performance</option>
                <option value="engagement">Highest Engagement</option>
                <option value="experience">Most Experience</option>
                <option value="name">Name (A–Z)</option>
              </select>
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`rounded-md p-1.5 transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`rounded-md p-1.5 transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                aria-label="Table view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Department filter pills */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
          {['All', ...DEPARTMENTS.map((d) => d.name)].map((dept) => {
            const active = department === dept;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => setDepartment(dept)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-all ${
                  active
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
                }`}
              >
                {dept === 'All' ? 'All Departments' : dept}
              </button>
            );
          })}
        </div>
      </div>

      {/* Note about sample scope */}
      <p className="text-xs text-slate-500">
        Showing <strong className="font-semibold text-slate-800">{filtered.length}</strong> sample profiles
        from the <strong className="font-semibold text-slate-800">{ORG_KPIS.totalEmployees}-employee</strong>{' '}
        demo directory. Click any employee to inspect full skill proficiency and AI recommendations.
      </p>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="card-surface py-16 text-center">
          <p className="text-sm font-semibold text-slate-900">No employees match those filters</p>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing your search term or selecting a different department.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((emp) => (
            <button
              key={emp.id}
              type="button"
              onClick={() => setSelectedEmployee(emp)}
              className="card-surface employee-card group flex flex-col p-5 text-left w-full cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/25"
            >
              {/* Subtle top accent reveal on hover */}
              <span
                className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-600 via-indigo-500 to-teal-400 opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100"
                aria-hidden="true"
              />

              <div className="flex items-start justify-between gap-3 w-full">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="shrink-0 rounded-full transition-transform duration-300 ease-out group-hover:scale-105 group-hover:ring-4 group-hover:ring-blue-100/80">
                    <EmployeeAvatar
                      initials={emp.initials}
                      colorClass={emp.avatarColor}
                      size="md"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-slate-900 transition-colors duration-200 group-hover:text-blue-600">
                      {emp.name}
                    </h3>
                    <p className="truncate text-xs text-slate-500 transition-colors duration-200 group-hover:text-slate-600">
                      {emp.designation}
                    </p>
                  </div>
                </div>
                <StatusBadge status={emp.status} />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 border border-slate-100 transition-all duration-300 ease-out group-hover:bg-blue-50/45 group-hover:border-blue-100/80">
                <div>
                  <p className="text-[10px] font-medium text-slate-400">Dept</p>
                  <p className="mt-0.5 truncate text-xs font-semibold text-slate-800">
                    {emp.department.split(' ')[0]}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-slate-400">Experience</p>
                  <p className="mt-0.5 text-xs font-semibold text-slate-800 tabular-nums">
                    {emp.experience} yrs
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-medium text-slate-400">Perf. Score</p>
                  <p
                    className={`mt-0.5 text-xs font-semibold tabular-nums ${
                      emp.performanceScore >= 88
                        ? 'text-blue-600'
                        : emp.performanceScore >= 80
                        ? 'text-emerald-600'
                        : 'text-amber-600'
                    }`}
                  >
                    {emp.performanceScore}%
                  </p>
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {emp.skills.slice(0, 3).map((skill) => (
                  <Badge
                    key={skill.name}
                    variant="neutral"
                    className="text-[11px] py-0.5 transition-colors duration-200 group-hover:border-blue-200/70 group-hover:bg-white"
                  >
                    {skill.name}
                  </Badge>
                ))}
                {emp.skills.length > 3 && (
                  <span className="inline-flex items-center px-1.5 text-[11px] font-medium text-slate-400">
                    +{emp.skills.length - 3}
                  </span>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 w-full transition-colors duration-200 group-hover:border-blue-100/80">
                <span>Engagement: <strong className="text-slate-800 tabular-nums">{emp.engagementScore}%</strong></span>
                <span className="inline-flex items-center gap-0.5 font-medium text-blue-600 transition-transform duration-300 ease-out group-hover:translate-x-1">
                  View Profile
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className="card-surface overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 pl-5 pr-3">Employee</th>
                  <th className="py-3 px-3">Department</th>
                  <th className="py-3 px-3">Experience</th>
                  <th className="py-3 px-3">Performance</th>
                  <th className="py-3 px-3">Top Skills</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-3 pr-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((emp) => (
                  <tr
                    key={emp.id}
                    onClick={() => setSelectedEmployee(emp)}
                    className="employee-row group cursor-pointer"
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="flex items-center gap-3">
                        <div className="shrink-0 rounded-full transition-transform duration-300 ease-out group-hover:scale-105 group-hover:ring-2 group-hover:ring-blue-200">
                          <EmployeeAvatar
                            initials={emp.initials}
                            colorClass={emp.avatarColor}
                            size="sm"
                          />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900 transition-colors duration-200 group-hover:text-blue-600">
                            {emp.name}
                          </p>
                          <p className="text-[11px] text-slate-500">{emp.designation}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-slate-700">{emp.department}</td>
                    <td className="py-3.5 px-3 text-slate-700 tabular-nums">
                      {emp.experience} yrs
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-600 transition-all duration-300 group-hover:bg-blue-500"
                            style={{ width: `${emp.performanceScore}%` }}
                          />
                        </div>
                        <span className="font-semibold text-slate-900 tabular-nums">
                          {emp.performanceScore}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-wrap gap-1">
                        {emp.skills.slice(0, 2).map((s) => (
                          <Badge
                            key={s.name}
                            variant="neutral"
                            className="text-[10px] transition-colors duration-200 group-hover:bg-white group-hover:border-blue-200/70"
                          >
                            {s.name}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={emp.status} />
                    </td>
                    <td className="py-3.5 pl-3 pr-5 text-right">
                      <span className="inline-flex items-center gap-0.5 font-medium text-blue-600 transition-transform duration-300 ease-out group-hover:translate-x-1">
                        Details →
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Slide-over profile drawer */}
      <EmployeeDrawer
        employee={selectedEmployee}
        onClose={handleCloseDrawer}
        onEdit={handleOpenEdit}
        onDelete={handleDeleteEmployee}
      />

      {/* Add / Edit Employee Modal */}
      <EmployeeFormModal
        open={formModalOpen}
        employee={editingEmployee}
        onClose={() => {
          setFormModalOpen(false);
          setEditingEmployee(null);
        }}
        onSave={handleSaveEmployee}
      />

      {/* CSV Import Modal */}
      <CsvImportModal
        open={csvModalOpen}
        existingEmails={employees.map((e) => e.email)}
        onClose={() => setCsvModalOpen(false)}
        onImport={handleCsvImport}
      />
    </div>
  );
}
