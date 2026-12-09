import React, { useEffect, useState, useCallback } from 'react';
import { FlaskConical, Play, Download, XCircle, AlertTriangle } from 'lucide-react';
import { evaluationApi } from '../services/evaluationApi';

export const AIEvaluationPage = () => {
  const [datasets, setDatasets] = useState([]);
  const [runs, setRuns] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [mode, setMode] = useState('paired_comparison');
  const [caseLimit, setCaseLimit] = useState(20);
  const [selectedRunDetail, setSelectedRunDetail] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [dsRes, runsRes] = await Promise.all([
        evaluationApi.listDatasets(),
        evaluationApi.listRuns()
      ]);
      setDatasets(dsRes.datasets || []);
      if (dsRes.datasets?.length && !selectedDatasetId) {
        setSelectedDatasetId(dsRes.datasets[0].id);
      }
      setRuns(runsRes.runs || []);
    } catch (err) {
      setError(err.message || 'Failed to load AI evaluation workspace.');
    } finally {
      setLoading(false);
    }
  }, [selectedDatasetId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleStartRun = async () => {
    setConfirmOpen(false);
    setError('');
    try {
      await evaluationApi.createRun({
        datasetId: selectedDatasetId,
        mode,
        caseLimit: Number(caseLimit),
        requestId: crypto.randomUUID()
      });
      await loadAll();
    } catch (err) {
      setError(err.message || 'Failed to start evaluation run.');
    }
  };

  const handleInspectRun = async (runId) => {
    try {
      const detail = await evaluationApi.getRun(runId);
      setSelectedRunDetail(detail);
    } catch (err) {
      setError(err.message || 'Failed to load run details.');
    }
  };

  const handleExportRun = async (runId, format) => {
    try {
      const { blob, filename } = await evaluationApi.exportRun(runId, format);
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
            <FlaskConical className="w-5 h-5 text-emerald-400" />
            AI Evaluation & Prompt Performance
          </h2>
          <p className="text-sm text-slate-400">
            Run reproducible Generator-only, Generator-Critic, and Critic benchmark evaluations against golden datasets.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {error}
        </div>
      )}

      <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="block text-xs text-slate-400 mb-1">Golden Dataset</label>
          <select
            value={selectedDatasetId}
            onChange={(e) => setSelectedDatasetId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
          >
            {datasets.length === 0 && <option value="">No datasets registered</option>}
            {datasets.map((ds) => (
              <option key={ds.id} value={ds.id}>
                {ds.name} ({ds.version})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Evaluation Mode</label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
          >
            <option value="paired_comparison">Paired Comparison (Gen vs Gen-Critic)</option>
            <option value="generator_only">Generator Only</option>
            <option value="generator_critic">Generator + Critic</option>
            <option value="critic_benchmark">Critic Confusion Benchmark</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Case Limit (max 40)</label>
          <input
            type="number"
            min="1"
            max="40"
            value={caseLimit}
            onChange={(e) => setCaseLimit(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
          />
        </div>

        <button
          type="button"
          disabled={!selectedDatasetId}
          onClick={() => setConfirmOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 text-xs font-bold"
        >
          <Play className="w-4 h-4" />
          Review Budget & Run
        </button>
      </div>

      {confirmOpen && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              Confirm evaluation run: up to {caseLimit} cases in "{mode}" mode (max {Number(caseLimit) * 2} model calls).
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmOpen(false)}
              className="px-3 py-1.5 rounded bg-slate-800 text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleStartRun}
              className="px-3 py-1.5 rounded bg-emerald-500 text-slate-950 font-bold"
            >
              Confirm & Start
            </button>
          </div>
        </div>
      )}

      <div className="rounded-xl bg-slate-900/70 border border-slate-800 overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Loading evaluation runs...</div>
        ) : runs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No evaluation runs executed yet.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-3">Dataset</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Progress</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {runs.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-medium">{r.dataset_name}</td>
                  <td className="px-4 py-3">{r.evaluation_mode}</td>
                  <td className="px-4 py-3">{r.is_mock ? 'Mock' : 'Live Gemini'}</td>
                  <td className="px-4 py-3 font-mono">
                    {r.completed_case_count}/{r.requested_case_count}
                  </td>
                  <td className="px-4 py-3 capitalize">{r.status}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => handleInspectRun(r.id)}
                      className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700"
                    >
                      Inspect
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExportRun(r.id, 'json')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700"
                    >
                      <Download className="w-3 h-3" />
                      JSON
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedRunDetail && (
        <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">
              Run Results ({selectedRunDetail.results.length} records)
            </h3>
            <button
              type="button"
              onClick={() => setSelectedRunDetail(null)}
              className="text-xs text-slate-400 hover:text-white"
            >
              <XCircle className="w-4 h-4" />
            </button>
          </div>
          <div className="text-xs text-slate-300">
            Schema Validity: {selectedRunDetail.summary.schemaValidityRate ?? 'N/A'}% • Source Ref Validity:{' '}
            {selectedRunDetail.summary.sourceReferenceValidityRate ?? 'N/A'}%
          </div>
        </div>
      )}
    </div>
  );
};
