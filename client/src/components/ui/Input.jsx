import React, { forwardRef } from 'react';

export const Input = forwardRef(({
  label,
  error,
  helperText,
  leftIcon: LeftIcon,
  rightIcon: RightIcon,
  className = '',
  id,
  type = 'text',
  ...props
}, ref) => {
  const inputId = id || props.name || Math.random().toString(36).substring(7);

  return (
    <div className="w-full flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-xs font-semibold text-slate-300">
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {LeftIcon && (
          <div className="absolute left-3 text-slate-400 pointer-events-none">
            <LeftIcon className="w-4 h-4" />
          </div>
        )}
        <input
          id={inputId}
          ref={ref}
          type={type}
          className={`w-full bg-slate-900/90 text-slate-100 placeholder-slate-500 text-sm rounded-lg border ${
            error
              ? 'border-rose-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
              : 'border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500'
          } ${LeftIcon ? 'pl-9' : 'pl-3.5'} ${RightIcon ? 'pr-10' : 'pr-3.5'} py-2 transition-colors focus:outline-none ${className}`}
          {...props}
        />
        {RightIcon && (
          <div className="absolute right-3 text-slate-400">
            <RightIcon className="w-4 h-4" />
          </div>
        )}
      </div>
      {error && (
        <span className="text-xs text-rose-400 font-medium">
          {error}
        </span>
      )}
      {!error && helperText && (
        <span className="text-xs text-slate-400">
          {helperText}
        </span>
      )}
    </div>
  );
});

Input.displayName = 'Input';
