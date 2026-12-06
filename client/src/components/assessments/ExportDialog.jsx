import React, { useState } from 'react';
import { Download, FileText, FileSpreadsheet, FileJson, X, ShieldAlert } from 'lucide-react';
import { exportApi } from '../../services/exportApi';

export const ExportDialog = ({ isOpen, onClose, versionId, assessmentTitle, versionNumber, onExported }) => {
  const [format, setFormat] = useState('pdf');
  const [variant, setVariant] = useState('student');
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleExport = async () => {
    setExporting(true);
    setError('');
    try {
      const { blob, filename } = await exportApi.exportVersion(versionId, { format, variant });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      if (onExported) onExported();
      onClose();
    } catch (err) {
      setError(err.message || 'Export failed.');
    } finally {
      setExporting(false);
    }
  };

  const formats = [
    { id: 'pdf', label: 'PDF Document', desc: 'Formatted printable paper', icon: FileText },
    { id: 'csv', label: 'CSV Spreadsheet', desc: 'Tabular question data', icon: FileSpreadsheet },
    { id: 'json', label: 'JSON Package', desc: 'Structured version payload', icon: FileJson }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h3 className="text-base font-bold text-white">Export Published Assessment</h3>
            <p className="text-xs text-slate-400">
              {assessmentTitle} (v{versionNumber})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Export Format
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {formats.map((item) => {
                const Icon = item.icon;
                const active = format === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFormat(item.id)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      active
                        ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-300'
                        : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <Icon className="w-5 h-5 mb-1.5" />
                    <div className="text-xs font-semibold">{item.label}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{item.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Audience Variant
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setVariant('student')}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  variant === 'student'
                    ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-300'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="text-sm font-semibold">Student Paper</div>
                <div className="text-xs text-slate-400 mt-1">
                  Excludes answer keys, explanations, and audit notes.
                </div>
              </button>
              <button
                type="button"
                onClick={() => setVariant('educator')}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  variant === 'educator'
                    ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-300'
                    : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="text-sm font-semibold">Educator Answer Key</div>
                <div className="text-xs text-slate-400 mt-1">
                  Includes solutions, corrected code, and explanations.
                </div>
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-800 bg-slate-950/40">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={exporting}
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-bold transition-colors"
          >
            <Download className="w-4 h-4" />
            {exporting ? 'Generating...' : `Download ${format.toUpperCase()}`}
          </button>
        </div>
      </div>
    </div>
  );
};
