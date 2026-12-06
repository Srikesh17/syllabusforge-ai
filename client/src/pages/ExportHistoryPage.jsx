import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FileDown, Eye } from 'lucide-react';
import { exportApi } from '../services/exportApi';

export const ExportHistoryPage = () => {
  const [exportsList, setExportsList] = useState([]);
  const [format, setFormat] = useState('all');
  const [variant, setVariant] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadExports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await exportApi.list({ format, variant, limit: 50 });
      setExportsList(data.exports || []);
    } catch (err) {
      setError(err.message || 'Failed to load export history.');
    } finally {
      setLoading(false);
    }
  }, [format, variant]);

  useEffect(() => {
    loadExports();
  }, [loadExports]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Assessment Export History</h2>
          <p className="text-sm text-slate-400">
            Audit trail of published PDF, CSV, and JSON assessment exports.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
          >
            <option value="all">All Formats</option>
            <option value="pdf">PDF</option>
            <option value="csv">CSV</option>
            <option value="json">JSON</option>
          </select>
          <select
            value={variant}
            onChange={(e) => setVariant(e.target.value)}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
          >
            <option value="all">All Variants</option>
            <option value="student">Student</option>
            <option value="educator">Educator Key</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {error}
        </div>
      )}

      <div className="rounded-xl bg-slate-900/70 border border-slate-800 overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Loading export history...</div>
        ) : exportsList.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            <FileDown className="w-8 h-8 text-slate-500 mx-auto mb-2" />
            No assessment exports recorded yet.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3">Assessment</th>
                <th className="px-4 py-3">Format</th>
                <th className="px-4 py-3">Variant</th>
                <th className="px-4 py-3">File Size</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Created</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {exportsList.map((exp) => (
                <tr key={exp.id} className="hover:bg-slate-900">
                  <td className="px-4 py-3 font-medium">
                    {exp.assessment_title} (v{exp.version_number})
                  </td>
                  <td className="px-4 py-3 uppercase font-mono">{exp.export_format}</td>
                  <td className="px-4 py-3 capitalize">{exp.export_variant}</td>
                  <td className="px-4 py-3 font-mono">
                    {Math.max(1, Math.round((exp.file_size_bytes || 0) / 1024))} KB
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] capitalize ${
                        exp.status === 'completed'
                          ? 'bg-emerald-500/10 text-emerald-300'
                          : 'bg-rose-500/10 text-rose-300'
                      }`}
                    >
                      {exp.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-400">
                    {new Date(exp.created_at).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/app/assessment-versions/${exp.assessment_version_id}/preview`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
