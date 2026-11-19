import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  PlusCircle,
  Layers,
  ShieldCheck,
  RotateCcw,
  ShieldAlert,
  BarChart3
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { WorkflowPipeline } from '../components/dashboard/WorkflowPipeline';
import { DashboardCharts } from '../components/dashboard/DashboardCharts';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import { useAssessments } from '../context/AssessmentContext';

export const DashboardPage = () => {
  const { stats, resetData } = useAssessments();

  return (
    <div className="space-y-6">
      {/* Demo Mode Notice Banner */}
      <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              SME Content Operations Workspace
              <Badge variant="emerald" size="xs">Phase 1 Demo</Badge>
            </h2>
            <p className="text-xs text-slate-400">
              Sample data active. In-memory and local demonstration workflows simulate the full assessment review lifecycle.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={resetData}
            leftIcon={RotateCcw}
            title="Reset question statuses to default demo state"
          >
            Reset Demo State
          </Button>
          <NavLink to="/app/studio">
            <Button variant="primary" size="sm" leftIcon={Sparkles}>
              New Assessment
            </Button>
          </NavLink>
        </div>
      </div>

      {/* Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Questions */}
        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">Total Questions Generated</p>
            <p className="text-2xl font-black text-slate-100 font-mono mt-1">{stats.totalQuestions}</p>
            <p className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1">
              <span>Across 5 CS Domains</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
        </Card>

        {/* Card 2: Questions Approved */}
        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">Questions Approved</p>
            <p className="text-2xl font-black text-emerald-400 font-mono mt-1">{stats.approvedCount}</p>
            <p className="text-[11px] text-slate-400 mt-1">
              Ready for Canvas / QTI export
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center border border-teal-500/20">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </Card>

        {/* Card 3: Questions Flagged */}
        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">Questions Flagged</p>
            <p className="text-2xl font-black text-amber-400 font-mono mt-1">{stats.flaggedCount}</p>
            <p className="text-[11px] text-amber-400/90 mt-1">
              Requiring SME diagnostic review
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </Card>

        {/* Card 4: Estimated Review Time */}
        <Card className="p-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-400">Estimated Review Time</p>
            <p className="text-2xl font-black text-sky-400 font-mono mt-1">{stats.estimatedReviewTimeMinutes}m</p>
            <p className="text-[11px] text-slate-400 mt-1">
              Based on ~3.5 min/flagged item
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-sky-500/10 text-sky-400 flex items-center justify-center border border-sky-500/20">
            <Clock className="w-6 h-6" />
          </div>
        </Card>
      </div>

      {/* Quick Action Navigation Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <NavLink
          to="/app/studio"
          className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 hover:bg-slate-900 transition-all flex items-center gap-3.5 group"
        >
          <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:scale-110 transition-transform">
            <PlusCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-100">Create Assessment</p>
            <p className="text-[11px] text-slate-400">Draft questions from course syllabus notes</p>
          </div>
        </NavLink>

        <NavLink
          to="/app/questions"
          className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-teal-500/40 hover:bg-slate-900 transition-all flex items-center gap-3.5 group"
        >
          <div className="p-2.5 rounded-lg bg-teal-500/10 text-teal-400 group-hover:scale-110 transition-transform">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-100">Review Question Bank</p>
            <p className="text-[11px] text-slate-400">Search, filter, edit, and approve items</p>
          </div>
        </NavLink>

        <NavLink
          to="/app/auditor"
          className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-sky-500/40 hover:bg-slate-900 transition-all flex items-center gap-3.5 group"
        >
          <div className="p-2.5 rounded-lg bg-sky-500/10 text-sky-400 group-hover:scale-110 transition-transform">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-100">Launch AI Auditor</p>
            <p className="text-[11px] text-slate-400">Inspect 5-dimension quality scorecards</p>
          </div>
        </NavLink>
      </div>

      {/* Workflow Summary */}
      <WorkflowPipeline />

      {/* Visualizations */}
      <DashboardCharts />

      {/* Recent Activity Feed */}
      <RecentActivity />
    </div>
  );
};
