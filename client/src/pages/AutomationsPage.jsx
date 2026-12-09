import React, { useEffect, useState, useCallback } from 'react';
import { Workflow, Plus, Play, Pause, Archive, RefreshCw } from 'lucide-react';
import { automationApi } from '../services/automationApi';
import { documentApi } from '../services/documentApi';
import { apiClient } from '../services/apiClient';

const TERMINAL_RUN_STATUSES = new Set(['completed', 'partially_completed', 'failed', 'cancelled', 'awaiting_human_review']);

export const AutomationsPage = () => {
  const [automations, setAutomations] = useState([]);
  const [runs, setRuns] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [n8nConfigured, setN8nConfigured] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    name: '',
    workflowType: 'document_to_review',
    sourceDocumentId: '',
    questionCount: 5,
    frequency: 'manual'
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [autoRes, runsRes, docsRes, healthRes] = await Promise.all([
        automationApi.list(),
        automationApi.listRuns({ limit: 20 }),
        documentApi.list({ limit: 50 }),
        apiClient('/health')
      ]);
      setAutomations(autoRes.automations || []);
      setRuns(runsRes.runs || []);
      setDocuments(docsRes.documents || []);
      setN8nConfigured(Boolean(healthRes?.features?.n8nConfigured));
    } catch (err) {
      setError(err.message || 'Failed to load automations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const hasActive = runs.some((r) => !TERMINAL_RUN_STATUSES.has(r.status));
    if (!hasActive) return undefined;
    const timer = setInterval(() => {
      automationApi.listRuns({ limit: 20 }).then((r) => setRuns(r.runs || [])).catch(() => {});
    }, 4000);
    return () => clearInterval(timer);
  }, [runs]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await automationApi.create({
        name: form.name,
        workflowType: form.workflowType,
        sourceDocumentId: form.sourceDocumentId || undefined,
        generationConfiguration: { questionCount: Number(form.questionCount) },
        scheduleConfiguration: { frequency: form.frequency }
      });
      setShowCreate(false);
      setForm({ name: '', workflowType: 'document_to_review', sourceDocumentId: '', questionCount: 5, frequency: 'manual' });
      await loadData();
    } catch (err) {
      setError(err.message || 'Failed to create automation.');
    }
  };

  const handleTrigger = async (id) => {
    try {
      await automationApi.trigger(id, crypto.randomUUID());
      await loadData();
    } catch (err) {
      setError(err.message || 'Trigger failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Workflow className="w-5 h-5 text-emerald-400" />
            n8n Workflow Automations
          </h2>
          <p className="text-sm text-slate-400">
            Configure scheduled or on-demand pipelines that generate, audit, and queue questions for human review.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold"
        >
          <Plus className="w-4 h-4" />
          New Automation
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {error}
        </div>
      )}

      {showCreate && (
        <form onSubmit={handleCreate} className="p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="text-sm font-bold text-white">Create Automation Configuration</div>
          <div className="text-xs text-slate-400">
            Pipeline: Source Document → Generate → Validate → Critic Audit → Bounded Regenerate → Human Review Queue
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              type="text"
              placeholder="Automation Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
              required
            />
            <select
              value={form.sourceDocumentId}
              onChange={(e) => setForm({ ...form, sourceDocumentId: e.target.value })}
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
            >
              <option value="">Select Source Document</option>
              {documents.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.title}
                </option>
              ))}
            </select>
            <select
              value={form.frequency}
              onChange={(e) => setForm({ ...form, frequency: e.target.value })}
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
            >
              <option value="manual">Manual Trigger Only</option>
              <option value="daily">Daily Schedule</option>
              <option value="weekly">Weekly Schedule</option>
            </select>
            <input
              type="number"
              min="1"
              max="20"
              value={form.questionCount}
              onChange={(e) => setForm({ ...form, questionCount: e.target.value })}
              className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-3 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold"
            >
              Save Automation
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
          <div className="p-6 text-sm text-slate-400">Loading automations...</div>
        ) : automations.length === 0 ? (
          <div className="md:col-span-2 p-8 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-sm text-slate-400">
            No automation configurations created yet.
          </div>
        ) : (
          automations.map((auto) => (
            <div key={auto.id} className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">{auto.name}</h3>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 capitalize">
                  {auto.status}
                </span>
              </div>
              <div className="text-xs text-slate-400">
                Document: {auto.document_title || 'Unassigned'} • Schedule:{' '}
                {auto.schedule_configuration?.frequency || 'manual'}
              </div>
              <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800/80">
                {n8nConfigured && (
                  <button
                    type="button"
                    onClick={() => handleTrigger(auto.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-semibold"
                  >
                    <Play className="w-3 h-3" />
                    Run Now
                  </button>
                )}
                {auto.status !== 'enabled' ? (
                  <button
                    type="button"
                    onClick={() => automationApi.enable(auto.id).then(loadData)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Enable
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => automationApi.pause(auto.id).then(loadData)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                  >
                    <Pause className="w-3 h-3" />
                    Pause
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => automationApi.archive(auto.id).then(loadData)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:text-rose-300 text-xs text-slate-400"
                >
                  <Archive className="w-3 h-3" />
                  Archive
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="rounded-xl bg-slate-900/70 border border-slate-800 overflow-x-auto">
        <div className="px-4 py-3 border-b border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-400">
          Execution History
        </div>
        {runs.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">No automation runs recorded yet.</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-800 text-slate-400 uppercase">
              <tr>
                <th className="px-4 py-2.5">Automation</th>
                <th className="px-4 py-2.5">Trigger</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Started</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-slate-200">
              {runs.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-2.5 font-medium">{r.automation_name}</td>
                  <td className="px-4 py-2.5 capitalize">{r.trigger_type}</td>
                  <td className="px-4 py-2.5 capitalize">{r.status.replace(/_/g, ' ')}</td>
                  <td className="px-4 py-2.5 text-slate-400">
                    {r.started_at ? new Date(r.started_at).toLocaleString() : '-'}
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
