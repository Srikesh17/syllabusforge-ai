import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { MOCK_GENERATION_TRENDS, MOCK_DIFFICULTY_DISTRIBUTION } from '../../data/mockAnalytics';
import { useAssessments } from '../../context/AssessmentContext';

export const DashboardCharts = () => {
  const { stats } = useAssessments();

  // Dynamically reflect questions stats in breakdown
  const approvalData = [
    { name: 'Approved', value: stats.approvedCount || 7, color: '#10b981' },
    { name: 'Needs Revision', value: stats.flaggedCount || 2, color: '#f59e0b' },
    { name: 'Pending Review', value: stats.pendingCount || 1, color: '#38bdf8' }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
      {/* Chart 1: Questions Generated Over Time */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <div>
            <CardTitle>Questions Generated & Audited Over Time</CardTitle>
            <p className="text-xs text-slate-400">Weekly throughput across curriculum modules</p>
          </div>
          <span className="text-[11px] text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded">
            +32% MoM
          </span>
        </CardHeader>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={MOCK_GENERATION_TRENDS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorGen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorApp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2dd4bf" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#2dd4bf" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="week" stroke="#64748b" tick={{ fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                itemStyle={{ color: '#f1f5f9' }}
              />
              <Area type="monotone" dataKey="generated" stroke="#10b981" fillOpacity={1} fill="url(#colorGen)" name="Generated" />
              <Area type="monotone" dataKey="approved" stroke="#2dd4bf" fillOpacity={1} fill="url(#colorApp)" name="Approved" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Chart 2: Approval vs Rejection Breakdown */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Review Status Distribution</CardTitle>
            <p className="text-xs text-slate-400">Current triage ratio in active question bank</p>
          </div>
        </CardHeader>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={approvalData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={4}
                dataKey="value"
              >
                {approvalData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-4 text-xs pt-2 border-t border-slate-800">
          {approvalData.map((item) => (
            <div key={item.name} className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-slate-400">{item.name}:</span>
              <span className="font-semibold text-slate-200">{item.value}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Chart 3: Difficulty Distribution */}
      <Card className="lg:col-span-3">
        <CardHeader>
          <div>
            <CardTitle>Assessment Distribution by Difficulty Tier</CardTitle>
            <p className="text-xs text-slate-400">Balanced targeting for formative vs summative evaluation</p>
          </div>
        </CardHeader>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOCK_DIFFICULTY_DISTRIBUTION} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="difficulty" stroke="#64748b" tick={{ fontSize: 12 }} />
              <YAxis stroke="#64748b" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              />
              <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} name="Question Count" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};
