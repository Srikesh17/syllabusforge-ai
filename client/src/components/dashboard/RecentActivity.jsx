import React from 'react';
import { NavLink } from 'react-router-dom';
import { CheckCircle2, AlertTriangle, Clock, ArrowRight, ShieldCheck } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useAssessments } from '../../context/AssessmentContext';

export const RecentActivity = () => {
  const { questions } = useAssessments();

  const recentQuestions = questions.slice(0, 5);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Approved':
        return <CheckCircle2 className="w-4 h-4 text-indigo-600" />;
      case 'Needs Revision':
        return <AlertTriangle className="w-4 h-4 text-amber-400" />;
      case 'Rejected':
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      default:
        return <Clock className="w-4 h-4 text-sky-400" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Recent Assessment Review Activity</CardTitle>
          <p className="text-xs text-slate-500">Latest question audit states and SME validation actions</p>
        </div>
        <NavLink
          to="/app/questions"
          className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
        >
          View All Bank <ArrowRight className="w-3.5 h-3.5" />
        </NavLink>
      </CardHeader>

      <div className="divide-y divide-stone-200">
        {recentQuestions.map((q) => (
          <div key={q.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-stone-100 shrink-0 mt-0.5">
                {getStatusIcon(q.status)}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-xs text-slate-800">{q.title}</span>
                  <Badge variant="auto" size="xs">{q.status}</Badge>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{q.question}</p>
                <div className="flex items-center gap-3 text-[10px] text-slate-500 mt-1">
                  <span className="text-teal-400">{q.subject}</span>
                  <span>•</span>
                  <span>Bloom: {q.bloomLevel}</span>
                  <span>•</span>
                  <span>Diff: {q.difficulty}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              <NavLink
                to={`/app/auditor?id=${q.id}`}
                className="px-2.5 py-1 text-xs font-medium rounded bg-stone-100 hover:bg-stone-200 text-slate-700 hover:text-slate-900 flex items-center gap-1 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                Audit Report
              </NavLink>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
