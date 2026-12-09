import React, { useEffect, useState } from 'react';
import { FileBarChart2, Download, Plus } from 'lucide-react';
import { reportApi } from '../services/reportApi';

export const ReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const loadReports = async () => {
    setLoading(true);
    try {
      const data = await reportApi.listWeekly();
      setReports(data.reports || []);
    } catch (err) {
      setError(err.message || 'Failed to load weekly reports.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setError('');
    try {
      await reportApi.generateWeekly({});
      await loadReports();
    } catch (err) {
      setError(err.message || 'Failed to generate report.');
    } finally {
      setGenerating(false);
    }
  };

  const handleExport = async (id, format) => {
    try {
      const { blob, filename } = await reportApi.exportWeekly(id, format);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || 'Export failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FileBarChart2 className="w-5 h-5 text-emerald-400" />
            Weekly Educator Productivity Reports
          </h2>
          <p className="text-sm text-slate-400">
            Deterministic weekly snapshots of generation, auditing, human review, and export metrics.
          </p>
        </div>
        <button
          type="button"
          disabled={generating}
          onClick={handleGenerate}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold"
        >
          <Plus className="w-4 h-4" />
          {generating ? 'Generating...' : 'Generate Weekly Report'}
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-8 text-center text-sm text-slate-400">Loading weekly reports...</div>
      ) : reports.length === 0 ? (
        <div className="p-8 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-sm text-slate-400">
          No weekly reports generated yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => {
            const counts = rep.metrics_snapshot?.overview?.counts || {};
            const recs = rep.metrics_snapshot?.recommendations || [];
            return (
              <div key={rep.id} className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      Period: {String(rep.period_start).slice(0, 10)} to {String(rep.period_end).slice(0, 10)}
                    </h3>
                    <p className="text-xs text-slate-400">
                      Generated {new Date(rep.created_at).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleExport(rep.id, 'csv')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                    >
                      <Download className="w-3.5 h-3.5" />
                      CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExport(rep.id, 'json')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                    >
                      <Download className="w-3.5 h-3.5" />
                      JSON
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                    <div className="text-slate-400">Generated</div>
                    <div className="text-lg font-bold text-white mt-1">{counts.totalQuestions || 0}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                    <div className="text-slate-400">Approved</div>
                    <div className="text-lg font-bold text-emerald-400 mt-1">{counts.approvedQuestions || 0}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                    <div className="text-slate-400">Published</div>
                    <div className="text-lg font-bold text-sky-400 mt-1">{counts.publishedAssessments || 0}</div>
                  </div>
                  <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                    <div className="text-slate-400">Exports</div>
                    <div className="text-lg font-bold text-white mt-1">{counts.completedExports || 0}</div>
                  </div>
                </div>

                {recs.length > 0 && (
                  <div className="pt-2 border-t border-slate-800/80 text-xs text-slate-300 space-y-1">
                    <div className="font-semibold text-slate-200">Recommendations:</div>
                    {recs.map((r, i) => (
                      <div key={i}>• {r}</div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
