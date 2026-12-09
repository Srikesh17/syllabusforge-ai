import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
export const Toast = ({ toast, onClose }) => {
  if (!toast) return null;
  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />,
    warning: <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />,
    error: <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />,
    info: <Info className="w-5 h-5 text-sky-400 shrink-0" />,
  };
  const borders = {
    success: 'border-indigo-500/30 bg-white/95 text-slate-900',
    warning: 'border-amber-500/30 bg-white/95 text-slate-900',
    error: 'border-rose-500/30 bg-white/95 text-slate-900',
    info: 'border-sky-500/30 bg-white/95 text-slate-900',
  };
  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full transition-all duration-300 animate-in fade-in slide-in-from-bottom-5">
      <div
        className={`flex items-start gap-3 p-4 rounded-xl border shadow-xl backdrop-blur-md ${
          borders[toast.type] || borders.info
        }`}
      >
        {icons[toast.type] || icons.info}
        <div className="flex-1 text-sm font-medium pr-2">
          {toast.message}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Dismiss toast"
            className="text-slate-500 hover:text-slate-900 p-0.5 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};