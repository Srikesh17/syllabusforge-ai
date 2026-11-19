import React from 'react';
import { FileEdit, Cpu, ShieldCheck, CheckCircle2, Download } from 'lucide-react';

export const WorkflowPipeline = () => {
  const stages = [
    { name: 'Draft', count: '3 Notes', icon: FileEdit, status: 'complete' },
    { name: 'Generated', count: '10 Items', icon: Cpu, status: 'complete' },
    { name: 'Audited', count: '10 Reports', icon: ShieldCheck, status: 'active' },
    { name: 'Approved', count: '7 Certified', icon: CheckCircle2, status: 'pending' },
    { name: 'Exported', count: 'QTI / LMS', icon: Download, status: 'pending' },
  ];

  return (
    <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-5 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">Assessment Workflow Pipeline</h3>
          <p className="text-xs text-slate-400">Current progression of technical question batches across evaluation stages</p>
        </div>
        <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
          Batch #ASMT-05 Active
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {stages.map((stage, idx) => {
          const Icon = stage.icon;
          const isActive = stage.status === 'active';
          const isComplete = stage.status === 'complete';

          return (
            <div
              key={stage.name}
              className={`p-3 rounded-lg border flex flex-col justify-between relative ${
                isActive
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 ring-1 ring-emerald-500/30'
                  : isComplete
                  ? 'bg-slate-900/90 border-slate-800 text-slate-200'
                  : 'bg-slate-950/40 border-slate-800/60 text-slate-400'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-slate-400">0{idx + 1}</span>
                <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-400 animate-pulse' : isComplete ? 'text-teal-400' : 'text-slate-400'}`} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-100">{stage.name}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">{stage.count}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
