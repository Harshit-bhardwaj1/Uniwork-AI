import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Upload,
  FileSpreadsheet,
  Download,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  parseEmployeesCsv,
  getSampleCsvTemplate,
  downloadCsvFile,
} from '../../utils/csv';
import { Badge } from '../ui/Badge';

export function CsvImportModal({ open, existingEmails, onClose, onImport }) {
  const [dragging, setDragging] = useState(false);
  const [fileName, setFileName] = useState('');
  const [parseError, setParseError] = useState('');
  const [parsedRows, setParsedRows] = useState([]);
  const [duplicateMode, setDuplicateMode] = useState('skip');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    setDragging(false);
    setFileName('');
    setParseError('');
    setParsedRows([]);
    setDuplicateMode('skip');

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
  }, [open, onClose]);

  if (!open) return null;

  const emailSet = new Set(existingEmails.map((e) => e.trim().toLowerCase()));

  const handleFile = (file) => {
    if (!file) return;
    setParseError('');
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const { records, error } = parseEmployeesCsv(text);
      if (error) {
        setParseError(error);
        setParsedRows([]);
        return;
      }
      setParsedRows(records);
    };
    reader.onerror = () => {
      setParseError('Could not read the selected file. Please try again.');
      setParsedRows([]);
    };
    reader.readAsText(file);
  };

  const validRows = parsedRows.filter((r) => r.valid);
  const invalidCount = parsedRows.length - validRows.length;
  const duplicateCount = validRows.filter((r) =>
    emailSet.has(r.employee.email.trim().toLowerCase())
  ).length;

  const handleConfirm = () => {
    if (validRows.length === 0) return;
    onImport(
      validRows.map((r) => r.employee),
      duplicateMode
    );
  };

  const handleDownloadTemplate = () => {
    downloadCsvFile('uniwork-employees-template.csv', getSampleCsvTemplate());
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Import employees from CSV"
    >
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="animate-fade-in relative z-10 flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <FileSpreadsheet className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Import Employees via CSV
              </h2>
              <p className="text-[11px] text-slate-500">
                Upload a CSV roster to add or update employee profiles in bulk
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close CSV import modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5 space-y-5">
          {/* Template helper */}
          <div className="flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-xs text-slate-700 leading-relaxed">
              <p className="font-semibold text-slate-900">Supported CSV columns</p>
              <p className="mt-0.5 text-[11px] text-slate-600">
                <code className="font-mono">name</code> (required),{' '}
                <code className="font-mono">email, department, designation, location, status, experience, performanceScore, engagementScore, attendanceRate, skills</code>
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Skills format: <code className="font-mono">React:90:Technical|Leadership:75:Soft</code>
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Sample CSV
            </button>
          </div>

          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFile(file);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition-colors cursor-pointer ${
              dragging
                ? 'border-blue-500 bg-blue-50/70'
                : 'border-slate-300 bg-slate-50/60 hover:border-blue-400 hover:bg-blue-50/30'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0])}
            />
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white border border-slate-200 shadow-xs text-blue-600">
              <Upload className="h-5 w-5" />
            </div>
            <p className="mt-3 text-sm font-semibold text-slate-900">
              {fileName ? `Selected: ${fileName}` : 'Drop your CSV file here, or click to browse'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {fileName
                ? 'Click to choose a different CSV file'
                : 'Parsed securely in your browser — instant preview before import'}
            </p>
          </div>

          {parseError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
            >
              <XCircle className="h-4 w-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {/* Preview */}
          {parsedRows.length > 0 && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="emerald" dot>
                    {validRows.length} valid
                  </Badge>
                  {duplicateCount > 0 && (
                    <Badge variant="amber" dot>
                      {duplicateCount} matching email
                    </Badge>
                  )}
                  {invalidCount > 0 && (
                    <Badge variant="rose" dot>
                      {invalidCount} skipped (invalid)
                    </Badge>
                  )}
                </div>

                {duplicateCount > 0 && (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500 font-medium">Duplicates:</span>
                    <select
                      value={duplicateMode}
                      onChange={(e) => setDuplicateMode(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 focus:border-blue-500 focus:outline-none"
                    >
                      <option value="skip">Skip existing emails</option>
                      <option value="update">Update existing records</option>
                      <option value="add">Import as new records</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="max-h-60 overflow-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-slate-50 border-b border-slate-200 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="py-2 px-3">Row</th>
                        <th className="py-2 px-3">Employee</th>
                        <th className="py-2 px-3">Department</th>
                        <th className="py-2 px-3 text-right">Perf / Eng</th>
                        <th className="py-2 px-3">Check</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {parsedRows.slice(0, 50).map((r) => {
                        const isDup =
                          r.valid && emailSet.has(r.employee.email.trim().toLowerCase());
                        return (
                          <tr key={r.rowNumber} className={!r.valid ? 'bg-rose-50/40' : ''}>
                            <td className="py-2 px-3 text-slate-400 tabular-nums">
                              #{r.rowNumber}
                            </td>
                            <td className="py-2 px-3">
                              <p className="font-semibold text-slate-900">
                                {r.employee.name || '—'}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {r.employee.designation} · {r.employee.email || 'no email'}
                              </p>
                            </td>
                            <td className="py-2 px-3 text-slate-700">
                              {r.employee.department}
                            </td>
                            <td className="py-2 px-3 text-right tabular-nums text-slate-700">
                              {r.employee.performanceScore}% / {r.employee.engagementScore}%
                            </td>
                            <td className="py-2 px-3">
                              {!r.valid ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-700">
                                  <XCircle className="h-3.5 w-3.5" />
                                  {r.errors.join(', ')}
                                </span>
                              ) : isDup ? (
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-700">
                                  <AlertTriangle className="h-3.5 w-3.5" />
                                  Existing email
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  {r.warnings[0] || 'Ready'}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {parsedRows.length > 50 && (
                  <p className="border-t border-slate-100 bg-slate-50 px-3 py-1.5 text-[11px] text-slate-500">
                    Showing preview of first 50 of {parsedRows.length} rows.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <p className="text-[11px] text-slate-500">
            {validRows.length > 0
              ? `Ready to process ${validRows.length} employee record${validRows.length === 1 ? '' : 's'}.`
              : 'Upload a CSV file to preview records.'}
          </p>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={validRows.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-600 disabled:opacity-40 disabled:hover:bg-slate-900 transition-colors cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Import {validRows.length > 0 ? validRows.length : ''} Employees
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
