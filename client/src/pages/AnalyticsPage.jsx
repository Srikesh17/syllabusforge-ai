import React, { useEffect, useState, useCallback } from 'react';
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { Download, BarChart3, Clock, ShieldCheck, Layers, Cpu, Workflow } from 'lucide-react';
import { analyticsApi } from '../services/analyticsApi';
import { benchmarkApi } from '../services/benchmarkApi';

const TABS = [
  { id: 'overview', label: 'Overview', icon: BarChart3 },
  { id: 'quality', label: 'Content Quality', icon: ShieldCheck },
  { id: 'productivity', label: 'Productivity & Benchmarks', icon: Clock },
  { id: 'coverage', label: 'Educational Coverage', icon: Layers },
  { id: 'usage', label: 'AI Usage', icon: Cpu },
  { id: 'automation', label: 'Automation', icon: Workflow }
];

function formatRate(val) {
  return val === null || val === undefined ? 'N/A' : `${val}%`;
}

export const AnalyticsPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [rangeDays, setRangeDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState({
    overview: null,
    generation: null,
    audits: null,
    funnel: null,
    coverage: null,
    usage: null,
    productivity: null,
    automations: null,
    benchmarkComparison: null
  });
  const [benchForm, setBenchForm] = useState({
    workflowType: 'manual',
    requestedQuestionCount: 5,
    approvedQuestionCount: 5,
    activeDurationSeconds: 600
  });
  const [savingBench, setSavingBench] = useState(false);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { rangeDays };
      const [
        overview,
        generation,
        audits,
        funnel,
        coverage,
        usage,
        productivity,
        automations,
        benchmarkComparison
      ] = await Promise.all([
        analyticsApi.getOverview(params),
        analyticsApi.getGeneration(params),
        analyticsApi.getAudits(params),
        analyticsApi.getFunnel(params),
        analyticsApi.getCoverage(params),
        analyticsApi.getUsage(params),
        analyticsApi.getProductivity(params),
        analyticsApi.getAutomations(params),
        benchmarkApi.comparison()
      ]);
      setData({
        overview,
        generation,
        audits,
        funnel,
        coverage,
        usage,
        productivity,
        automations,
        benchmarkComparison
      });
    } catch (err) {
      setError(err.message || 'Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  }, [rangeDays]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  const handleExport = async (format) => {
    try {
      const { blob, filename } = await analyticsApi.exportData({ rangeDays, format });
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

  const handleRecordBenchmark = async (e) => {
    e.preventDefault();
    setSavingBench(true);
    try {
      const created = await benchmarkApi.create({
        workflowType: benchForm.workflowType,
        requestedQuestionCount: Number(benchForm.requestedQuestionCount),
        measurementMethod: benchForm.workflowType === 'manual' ? 'self_reported' : 'instrumented'
      });
      await benchmarkApi.finish(created.benchmark.id, {
        approvedQuestionCount: Number(benchForm.approvedQuestionCount),
        activeDurationSeconds: Number(benchForm.activeDurationSeconds)
      });
      await loadAnalytics();
    } catch (err) {
      setError(err.message || 'Failed to record benchmark.');
    } finally {
      setSavingBench(false);
    }
  };

  const overview = data.overview;
  const funnelData = data.funnel?.funnel
    ? [
        { stage: 'Generated', count: data.funnel.funnel.generated || 0 },
        { stage: 'Audited', count: data.funnel.funnel.audited || 0 },
        { stage: 'AI Passed', count: data.funnel.funnel.ai_passed || 0 },
        { stage: 'Reviewed', count: data.funnel.funnel.human_reviewed || 0 },
        { stage: 'Approved', count: data.funnel.funnel.human_approved || 0 },
        { stage: 'Published', count: data.funnel.funnel.published || 0 }
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Product & Quality Analytics</h2>
          <p className="text-sm text-slate-400">
            Database-backed generation, AI audit, human review, productivity, and token usage metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={rangeDays}
            onChange={(e) => setRangeDays(Number(e.target.value))}
            className="px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
            <option value={366}>Last 12 months</option>
          </select>
          <button
            type="button"
            onClick={() => handleExport('csv')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-200"
          >
            <Download className="w-3.5 h-3.5" />
            CSV
          </button>
          <button
            type="button"
            onClick={() => handleExport('json')}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-200"
          >
            <Download className="w-3.5 h-3.5" />
            JSON
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                active
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">
          {error}
        </div>
      )}

      {loading && !overview ? (
        <div className="p-10 text-center text-sm text-slate-400">Loading analytics...</div>
      ) : activeTab === 'overview' && overview ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Questions Generated', val: overview.counts.totalQuestions },
              { label: 'Questions Audited', val: overview.counts.auditedQuestions },
              { label: 'Human Approved', val: overview.counts.approvedQuestions },
              { label: 'Human Approval Rate', val: formatRate(overview.rates.humanApprovalRate) },
              { label: 'Human Edit Rate', val: formatRate(overview.rates.humanEditRate) },
              { label: 'AI Audit Pass Rate', val: formatRate(overview.rates.aiAuditPassRate) }
            ].map((kpi) => (
              <div key={kpi.label} className="p-4 rounded-xl bg-slate-900/70 border border-slate-800">
                <div className="text-xs text-slate-400">{kpi.label}</div>
                <div className="text-xl font-bold text-white mt-1 font-mono">{kpi.val}</div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-4">Daily Generation & Review Trend</h3>
              {(!data.generation?.trends || data.generation.trends.length === 0) ? (
                <div className="h-56 flex items-center justify-center text-xs text-slate-400">
                  No generation data in selected period.
                </div>
              ) : (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data.generation.trends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 12 }} />
                      <Area type="monotone" dataKey="generated_count" stroke="#38bdf8" fill="#38bdf8" fillOpacity={0.2} name="Generated" />
                      <Area type="monotone" dataKey="approved_count" stroke="#10b981" fill="#10b981" fillOpacity={0.2} name="Approved" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-800">
              <h3 className="text-sm font-bold text-white mb-4">Cohort Production Funnel</h3>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={funnelData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="stage" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: 12 }} />
                    <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === 'quality' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white">AI Audit Issue Breakdown</h3>
            {(!data.audits?.issues || data.audits.issues.length === 0) ? (
              <p className="text-xs text-slate-400">No audit issues recorded in this period.</p>
            ) : (
              <div className="space-y-2">
                {data.audits.issues.map((iss, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs">
                    <span className="text-slate-200">{iss.category} ({iss.severity})</span>
                    <span className="font-mono font-bold text-emerald-400">{iss.count}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white">Regeneration Summary</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="text-slate-400">Questions Regenerated</div>
                <div className="text-lg font-bold text-white mt-1">{data.audits?.regeneration?.questions_regenerated || 0}</div>
              </div>
              <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="text-slate-400">Total Attempts</div>
                <div className="text-lg font-bold text-white mt-1">{data.audits?.regeneration?.total_attempts || 0}</div>
              </div>
            </div>
          </div>
        </div>
      ) : activeTab === 'productivity' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white">Educator Active Review Throughput</h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="text-slate-400">Approved / Active Hour</div>
                <div className="text-lg font-bold text-emerald-400 mt-1">
                  {data.productivity?.approvedQuestionsPerActiveHour ?? 'N/A'}
                </div>
              </div>
              <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
                <div className="text-slate-400">Median Review Duration</div>
                <div className="text-lg font-bold text-white mt-1">
                  {overview?.reviewDuration?.medianActiveSeconds !== null
                    ? `${overview.reviewDuration.medianActiveSeconds}s`
                    : 'N/A'}
                </div>
              </div>
            </div>
            {data.benchmarkComparison?.hasValidManualBaseline ? (
              <div className="space-y-2 pt-2">
                <div className="text-xs font-semibold text-slate-300">Paired Manual vs AI Benchmarks</div>
                {data.benchmarkComparison.pairedComparisons.map((p) => (
                  <div key={p.benchmarkGroupId} className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-xs flex justify-between">
                    <span>Manual: {p.manualDurationSeconds}s vs AI: {p.aiAssistedDurationSeconds}s</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {p.timeSavingPercentage}% saved
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                No paired manual baseline recorded yet. Log a manual and AI-assisted session to measure time savings.
              </p>
            )}
          </div>

          <form onSubmit={handleRecordBenchmark} className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-white">Record Productivity Benchmark Session</h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Workflow Type</label>
                <select
                  value={benchForm.workflowType}
                  onChange={(e) => setBenchForm({ ...benchForm, workflowType: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                >
                  <option value="manual">Manual Baseline</option>
                  <option value="ai_assisted">AI-Assisted</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Active Duration (sec)</label>
                <input
                  type="number"
                  min="1"
                  value={benchForm.activeDurationSeconds}
                  onChange={(e) => setBenchForm({ ...benchForm, activeDurationSeconds: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={savingBench}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold"
            >
              {savingBench ? 'Saving...' : 'Save Benchmark Session'}
            </button>
          </form>
        </div>
      ) : activeTab === 'coverage' ? (
        <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
          <h3 className="text-sm font-bold text-white">Educational Coverage Breakdown</h3>
          {(!data.coverage?.breakdown || data.coverage.breakdown.length === 0) ? (
            <p className="text-xs text-slate-400">No questions generated in selected period.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-800 text-slate-400 uppercase">
                  <tr>
                    <th className="py-2 px-3">Topic</th>
                    <th className="py-2 px-3">Type</th>
                    <th className="py-2 px-3">Difficulty</th>
                    <th className="py-2 px-3">Bloom</th>
                    <th className="py-2 px-3">Review Status</th>
                    <th className="py-2 px-3 text-right">Count</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200">
                  {data.coverage.breakdown.map((row, idx) => (
                    <tr key={idx}>
                      <td className="py-2 px-3">{row.topic || 'General'}</td>
                      <td className="py-2 px-3 uppercase">{row.question_type}</td>
                      <td className="py-2 px-3 capitalize">{row.difficulty}</td>
                      <td className="py-2 px-3 capitalize">{row.bloom_level}</td>
                      <td className="py-2 px-3 capitalize">{row.review_status.replace('_', ' ')}</td>
                      <td className="py-2 px-3 text-right font-mono font-bold">{row.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : activeTab === 'usage' ? (
        <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">AI Token Usage & Cost Tracking</h3>
            <span className="text-xs font-mono text-emerald-400">
              Total Tokens: {data.usage?.totals?.totalTokens || 0}
            </span>
          </div>
          {(!data.usage?.byOperation || data.usage.byOperation.length === 0) ? (
            <p className="text-xs text-slate-400">No model usage records in selected period.</p>
          ) : (
            <div className="space-y-2">
              {data.usage.byOperation.map((row, idx) => (
                <div key={idx} className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-semibold text-white capitalize">{row.operation_type}</span>{' '}
                    <span className="text-slate-400">({row.model_name})</span>
                  </div>
                  <div className="font-mono text-slate-200">
                    {row.total_tokens} tokens • {row.request_count} reqs
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
            <div className="text-slate-400">Total Runs</div>
            <div className="text-lg font-bold text-white mt-1">{data.automations?.totalRuns || 0}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
            <div className="text-slate-400">Completed</div>
            <div className="text-lg font-bold text-emerald-400 mt-1">{data.automations?.completedRuns || 0}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
            <div className="text-slate-400">Failed</div>
            <div className="text-lg font-bold text-rose-400 mt-1">{data.automations?.failedRuns || 0}</div>
          </div>
          <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800">
            <div className="text-slate-400">Completion Rate</div>
            <div className="text-lg font-bold text-white mt-1">{formatRate(data.automations?.completionRate)}</div>
          </div>
        </div>
      )}
    </div>
  );
};
