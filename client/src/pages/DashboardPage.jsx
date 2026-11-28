import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  FileText,
  FileCheck,
  FileClock,
  Archive,
  Plus,
  ArrowRight,
  Clock,
  Loader2
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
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
    archivedDocuments: 0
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
        setOverview(overviewData || { totalDocuments: 0, draftDocuments: 0, readyDocuments: 0, archivedDocuments: 0 });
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

  const chartData = [
    { name: 'Ready', value: overview.readyDocuments, color: '#10b981' },
    { name: 'Draft', value: overview.draftDocuments, color: '#f59e0b' },
    { name: 'Archived', value: overview.archivedDocuments, color: '#64748b' }
  ].filter((item) => item.value > 0);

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
      default:
        return act.event_type.replace(/_/g, ' ');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100">
            Welcome back, {user?.fullName || 'Educator'}
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Overview of your educational curriculum documents and recent authoring activity.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <NavLink to="/app/documents">
            <Button variant="outline" size="sm">
              View Document Library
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
            <p className="text-xs font-semibold text-slate-400">Total Documents</p>
            <p className="text-2xl font-black text-slate-100 font-mono mt-1">
              {overview.totalDocuments}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Educational source files</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <FileText className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">Ready for Assessment</p>
            <p className="text-2xl font-black text-emerald-400 font-mono mt-1">
              {overview.readyDocuments}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Verified source material</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20">
            <FileCheck className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">Draft Documents</p>
            <p className="text-2xl font-black text-amber-400 font-mono mt-1">
              {overview.draftDocuments}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Currently in progress</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
            <FileClock className="w-6 h-6" />
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">Archived Documents</p>
            <p className="text-2xl font-black text-slate-400 font-mono mt-1">
              {overview.archivedDocuments}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">Retained in storage</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-800 text-slate-400 flex items-center justify-center border border-slate-700">
            <Archive className="w-6 h-6" />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          <Card className="p-5">
            <CardHeader className="pb-3 mb-3">
              <CardTitle>Recent Educational Documents</CardTitle>
              <NavLink
                to="/app/documents"
                className="text-xs font-medium text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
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
              <div className="divide-y divide-slate-800">
                {recentDocs.map((doc) => (
                  <div
                    key={doc.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <NavLink
                          to={`/app/studio/${doc.id}`}
                          className="font-semibold text-sm text-slate-100 hover:text-emerald-400 transition-colors"
                        >
                          {doc.title}
                        </NavLink>
                        <Badge variant="auto" size="xs">
                          {doc.status}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400 mt-1">
                        {doc.subject && <span className="text-emerald-400">{doc.subject}</span>}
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
                        Edit
                      </Button>
                    </NavLink>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          {chartData.length > 0 && (
            <Card className="p-5">
              <CardHeader className="pb-2 mb-2">
                <CardTitle>Document Status Breakdown</CardTitle>
              </CardHeader>
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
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
              <div className="flex justify-center gap-4 text-xs pt-2 border-t border-slate-800">
                {chartData.map((item) => (
                  <div key={item.name} className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-slate-400">{item.name}:</span>
                    <span className="font-semibold text-slate-200">{item.value}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card className="p-5">
            <CardHeader className="pb-3 mb-3">
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>

            {activity.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                No recent activity recorded.
              </p>
            ) : (
              <div className="space-y-3">
                {activity.slice(0, 7).map((act) => (
                  <div key={act.id} className="flex items-start gap-2.5 text-xs">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-slate-200">{formatActivityText(act)}</p>
                      <span className="text-[10px] text-slate-400">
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
