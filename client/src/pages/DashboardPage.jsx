import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  FileText,
  FileCheck,
  Sparkles,
  Layers,
  Plus,
  ArrowRight,
  Clock,
  Loader2,
  History
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { dashboardApi } from '../services/dashboardApi.js';
import { useAuth } from '../context/AuthContext';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [overview, setOverview] = useState({
    totalDocuments: 0,
    draftDocuments: 0,
    readyDocuments: 0,
    archivedDocuments: 0,
    totalBatches: 0,
    completedBatches: 0,
    totalQuestions: 0,
    mcqCount: 0,
    debuggingCount: 0,
    difficultyDistribution: { easy: 0, medium: 0, hard: 0 },
    auditStatistics: {
      auditedQuestions: 0,
      passedCount: 0,
      needsRevisionCount: 0,
      criticalIssuesCount: 0,
      inconclusiveCount: 0,
      averageAuditScore: null
    }
  });
  const [recentDocs, setRecentDocs] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [overviewData, recentData, activityData] = await Promise.all([
          dashboardApi.getOverview(),
          dashboardApi.getRecentDocuments(),
          dashboardApi.getActivity()
        ]);
        if (overviewData) {
          setOverview(overviewData);
        }
        setRecentDocs(recentData || []);
        setActivity(activityData || []);
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  const typeChartData = [
    { name: 'MCQ', value: overview.mcqCount || 0, color: '#38bdf8' },
    { name: 'Debugging', value: overview.debuggingCount || 0, color: '#a855f7' }
  ].filter((item) => item.value > 0);

  const difficultyData = [
    { name: 'Easy', count: overview.difficultyDistribution?.easy || 0 },
    { name: 'Medium', count: overview.difficultyDistribution?.medium || 0 },
    { name: 'Hard', count: overview.difficultyDistribution?.hard || 0 }
  ];
  const hasDifficultyData = difficultyData.some((d) => d.count > 0);

  const formatActivityText = (act) => {
    switch (act.event_type) {
      case 'account_registered':
        return 'Account registered';
      case 'user_logged_in':
        return 'Signed in to workspace';
      case 'profile_updated':
        return 'Updated profile information';
      case 'document_created':
        return `Created document "${act.metadata?.title || 'Untitled'}"`;
      case 'document_updated':
        return `Updated document "${act.metadata?.title || 'Untitled'}"`;
      case 'document_marked_ready':
        return `Marked document "${act.metadata?.title || 'Untitled'}" as ready`;
      case 'document_archived':
        return `Archived document "${act.metadata?.title || 'Untitled'}"`;
      case 'document_restored':
        return `Restored document "${act.metadata?.title || 'Untitled'}"`;
      case 'document_deleted':
        return `Deleted document "${act.metadata?.title || 'Untitled'}"`;
      case 'document_duplicated':
        return `Duplicated document "${act.metadata?.title || 'Untitled'}"`;
      case 'generation_completed':
        return `Generated ${act.metadata?.generatedCount || 0} questions for "${act.metadata?.assessmentTitle || 'Assessment'}"`;
      case 'generation_failed':
        return `Generation failed for "${act.metadata?.assessmentTitle || 'Assessment'}"`;
      case 'generation_insufficient_source':
        return `Insufficient source material for "${act.metadata?.assessmentTitle || 'Assessment'}"`;
      case 'audit_completed':
        return `Audited question (${act.metadata?.qualityOutcome?.replace('_', ' ') || 'completed'})`;
      case 'audit_failed':
        return 'Question audit failed';
      case 'question_regenerated':
        return `Created Revision ${act.metadata?.revisionNumber || ''} via regeneration`;
      default:
        return act.event_type.replace(/_/g, ' ');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Welcome back, {user?.fullName || 'Educator'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Overview of your educational documents, generated assessments, and authoring activity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <NavLink to="/app/documents">
            <Button variant="outline" size="sm">
              Document Library
            </Button>
          </NavLink>
          <NavLink to="/app/studio">
            <Button variant="primary" size="sm" leftIcon={Plus}>
              New Document
            </Button>
          </NavLink>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Educational Documents</p>
            <p className="text-2xl font-black text-slate-900 font-mono mt-1">
              {overview.totalDocuments}
            </p>
            <p className="text-[11px] text-indigo-600 mt-1">
              {overview.readyDocuments} ready for generation
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-600/10 text-indigo-600 flex items-center justify-center border border-indigo-500/20">
            <FileText className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Generation Batches</p>
            <p className="text-2xl font-black text-teal-400 font-mono mt-1">
              {overview.totalBatches}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {overview.completedBatches} completed batches
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20">
            <History className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Generated Questions</p>
            <p className="text-2xl font-black text-sky-400 font-mono mt-1">
              {overview.totalQuestions}
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {overview.mcqCount} MCQs • {overview.debuggingCount} Debugging
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center border border-sky-500/20">
            <Layers className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Questions Audited</p>
            <p className="text-2xl font-black text-slate-900 font-mono mt-1">
              {overview.auditStatistics?.auditedQuestions || 0}
            </p>
            <p className="text-[11px] text-indigo-600 mt-1">
              {overview.auditStatistics?.passedCount || 0} passed • {overview.auditStatistics?.criticalIssuesCount || 0} critical
              {overview.auditStatistics?.averageAuditScore !== null && overview.auditStatistics?.averageAuditScore !== undefined
                ? ` • Avg ${overview.auditStatistics.averageAuditScore}`
                : ''}
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-stone-100 text-indigo-600 flex items-center justify-center border border-stone-300">
            <FileCheck className="w-6 h-6" />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Human Review Status</p>
            <p className="text-2xl font-black text-indigo-600 font-mono mt-1">
              {overview.reviewStatistics?.approved || 0} Approved
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {overview.reviewStatistics?.pendingReview || 0} pending • {overview.reviewStatistics?.inReview || 0} in review • {overview.reviewStatistics?.changesRequested || 0} changes requested
            </p>
          </div>
          <NavLink to="/app/reviews">
            <Button variant="outline" size="sm" rightIcon={ArrowRight}>
              Review Queue
            </Button>
          </NavLink>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">Published & Exported</p>
            <p className="text-2xl font-black text-sky-400 font-mono mt-1">
              {overview.publishingStatistics?.publishedVersions || 0} Published
            </p>
            <p className="text-[11px] text-slate-500 mt-1">
              {overview.publishingStatistics?.totalAssessments || 0} assessments • {overview.publishingStatistics?.completedExports || 0} exports
            </p>
          </div>
          <NavLink to="/app/assessments">
            <Button variant="outline" size="sm" rightIcon={ArrowRight}>
              Assessments
            </Button>
          </NavLink>
        </Card>
      </div>

      {(typeChartData.length > 0 || hasDifficultyData) && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {typeChartData.length > 0 && (
            <Card className="lg:col-span-5 p-5">
              <CardHeader className="pb-2 mb-2">
                <CardTitle>Question Type Distribution</CardTitle>
              </CardHeader>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={typeChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {typeChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center gap-4 text-xs pt-2 border-t border-stone-200">
                {typeChartData.map((item) => (
                  <div key={item.name} className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-slate-500">{item.name}:</span>
                    <span className="font-semibold text-slate-800">{item.value}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {hasDifficultyData && (
            <Card className="lg:col-span-7 p-5">
              <CardHeader className="pb-2 mb-2">
                <CardTitle>Generated Questions by Difficulty</CardTitle>
              </CardHeader>
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={difficultyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#64748b" tick={{ fontSize: 12 }} />
                    <YAxis stroke="#64748b" tick={{ fontSize: 11 }} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }}
                    />
                    <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} name="Questions" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <Card className="p-5">
            <CardHeader className="pb-3 mb-3">
              <CardTitle>Recent Educational Documents</CardTitle>
              <NavLink
                to="/app/documents"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
              >
                View Library <ArrowRight className="w-3.5 h-3.5" />
              </NavLink>
            </CardHeader>

            {recentDocs.length === 0 ? (
              <EmptyState
                icon={FileText}
                title="No documents yet"
                description="Create your first educational source document to start preparing assessments."
                actionText="Create Document"
                onAction={() => window.location.assign('/app/studio')}
              />
            ) : (
              <div className="divide-y divide-stone-200">
                {recentDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <NavLink
                          to={`/app/studio/${doc.id}`}
                          className="font-semibold text-sm text-slate-900 hover:text-indigo-600 transition-colors"
                        >
                          {doc.title}
                        </NavLink>
                        <Badge variant="auto" size="xs">
                          {doc.status}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                        {doc.subject && <span className="text-indigo-600">{doc.subject}</span>}
                        {doc.subject && doc.topic && <span>•</span>}
                        {doc.topic && <span>{doc.topic}</span>}
                        <span>•</span>
                        <span className="font-mono">
                          Updated {new Date(doc.updated_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <NavLink to={`/app/studio/${doc.id}`}>
                      <Button variant="ghost" size="sm">
                        Open in Studio
                      </Button>
                    </NavLink>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="p-5">
            <CardHeader className="pb-3 mb-3">
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>

            {activity.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No recent activity recorded.
              </p>
            ) : (
              <div className="space-y-3">
                {activity.slice(0, 7).map((act) => (
                  <div key={act.id} className="flex items-start gap-2.5 text-xs">
                    <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-slate-800">{formatActivityText(act)}</p>
                      <span className="text-[10px] text-slate-500">
                        {new Date(act.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
