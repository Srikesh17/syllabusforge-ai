import React, { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

export const Select = forwardRef(({
  label,
  error,
  options = [],
  className = '',
  id,
  children,
  ...props
}, ref) => {
  const selectId = id || props.name || Math.random().toString(36).substring(7);

  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-xs font-semibold text-slate-300">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          ref={ref}
          className={`w-full appearance-none bg-slate-900/90 text-slate-100 text-sm rounded-lg border ${
            error
              ? 'border-rose-500 focus:border-rose-500'
              : 'border-slate-800 focus:border-emerald-500'
          } px-3.5 py-2 pr-9 transition-colors focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer ${className}`}
          {...props}
        >
          {children || options.map((opt) => (
            <option key={opt.value} value={opt.value} className="bg-slate-900 text-slate-100">
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      </div>
      {error && (
        <span className="text-xs text-rose-400 font-medium">
          {error}
        </span>
      )}
    </div>
  );
});

Select.displayName = 'Select';
