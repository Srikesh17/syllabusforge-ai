import React from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { BarChart3, TrendingUp, ShieldAlert, Award, Clock, FileCheck } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import {
  MOCK_GENERATION_TRENDS,
  MOCK_BLOOM_DISTRIBUTION,
  MOCK_DIFFICULTY_DISTRIBUTION,
  MOCK_SUBJECT_BREAKDOWN,
  MOCK_REVIEW_VELOCITY
} from '../data/mockAnalytics';
import { useAssessments } from '../context/AssessmentContext';

export const AnalyticsPage = () => {
  const { stats } = useAssessments();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            Curriculum & Assessment Analytics
            <Badge variant="emerald" size="xs">Recharts Engine</Badge>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Pedagogical cognitive leveling distributions, pass/rejection velocity, and curriculum domain coverage.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-amber-300">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-medium">Sample Data — Demo Mode</span>
          </div>
        </div>
      </div>

      {/* Top Level Metric Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-slate-400 font-medium">Approval Throughput</p>
              <p className="text-2xl font-black text-emerald-400 font-mono mt-1">
                {Math.round((stats.approvedCount / Math.max(1, stats.totalQuestions)) * 100)}%
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">{stats.approvedCount} of {stats.totalQuestions} questions passed</p>
            </div>
            <div className="p-2.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Award className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-slate-400 font-medium">Average Review Time</p>
              <p className="text-2xl font-black text-teal-400 font-mono mt-1">3.4 min</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Down from 18 min manual baseline</p>
            </div>
            <div className="p-2.5 rounded-lg bg-teal-500/10 text-teal-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-slate-400 font-medium">Cognitive Depth Index</p>
              <p className="text-2xl font-black text-sky-400 font-mono mt-1">78.4%</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Higher-order Bloom (Apply/Analyze/Eval)</p>
            </div>
            <div className="p-2.5 rounded-lg bg-sky-500/10 text-sky-400">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs text-slate-400 font-medium">Active Question Pool</p>
              <p className="text-2xl font-black text-slate-100 font-mono mt-1">130 Items</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Across 5 Computer Science Tracks</p>
            </div>
            <div className="p-2.5 rounded-lg bg-slate-800 text-slate-300">
              <FileCheck className="w-5 h-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* Row 1: Generation Trends & Bloom's Taxonomy Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Trend Area Chart (7 cols) */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Assessment Generation & Approval Trajectory</CardTitle>
              <p className="text-xs text-slate-400">Weekly cohort output vs certified approval rates</p>
            </div>
            <Badge variant="emerald" size="xs">+42% 6-Wk Growth</Badge>
          </CardHeader>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={MOCK_GENERATION_TRENDS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="anGen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="anApp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="week" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="generated" stroke="#10b981" fillOpacity={1} fill="url(#anGen)" name="Generated" />
                <Area type="monotone" dataKey="approved" stroke="#2dd4bf" fillOpacity={1} fill="url(#anApp)" name="Approved" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Bloom's Level Distribution (5 cols) */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>Bloom's Taxonomy Cognitive Distribution</CardTitle>
              <p className="text-xs text-slate-400">Balance across memory vs analytical reasoning</p>
            </div>
          </CardHeader>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_BLOOM_DISTRIBUTION} layout="vertical" margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis type="number" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis dataKey="level" type="category" stroke="#64748b" tick={{ fontSize: 11 }} width={80} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#10b981" radius={[0, 4, 4, 0]}>
                  {MOCK_BLOOM_DISTRIBUTION.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Row 2: Subject Breakdown & Review Velocity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Subject Breakdown (7 cols) */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Curriculum Domain Throughput</CardTitle>
              <p className="text-xs text-slate-400">Approved vs Revision Required items per subject</p>
            </div>
          </CardHeader>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_SUBJECT_BREAKDOWN} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="subject" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                <Bar dataKey="approved" fill="#10b981" name="Approved Items" stackId="a" />
                <Bar dataKey="needsRevision" fill="#f59e0b" name="Needs Revision" stackId="a" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Review Velocity by Day (5 cols) */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div>
              <CardTitle>SME Review Velocity (Daily)</CardTitle>
              <p className="text-xs text-slate-400">Average review minutes per assessment item</p>
            </div>
            <span className="text-[11px] text-teal-400 font-mono">Triage Speed</span>
          </CardHeader>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_REVIEW_VELOCITY} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" tick={{ fontSize: 11 }} />
                <YAxis stroke="#64748b" tick={{ fontSize: 11 }} unit="m" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="avgMinutes" fill="#2dd4bf" radius={[4, 4, 0, 0]} name="Avg Review Time (min)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};
