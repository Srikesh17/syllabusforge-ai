import React from 'react';

export const Badge = ({
  children,
  variant = 'default',
  size = 'sm',
  className = '',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center font-medium rounded-full select-none';

  const variants = {
    default: 'bg-slate-800 text-slate-300 border border-slate-700/60',
    emerald: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
    teal: 'bg-teal-500/10 text-teal-300 border border-teal-500/30',
    amber: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
    rose: 'bg-rose-500/10 text-rose-400 border border-rose-500/30',
    sky: 'bg-sky-500/10 text-sky-400 border border-sky-500/30',
    purple: 'bg-purple-500/10 text-purple-300 border border-purple-500/30',
    indigo: 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/30'
  };

  let resolvedVariant = variant;
  const lower = String(children || '').toLowerCase();
  
  if (variant === 'auto') {
    if (lower.includes('approved') || lower.includes('passed') || lower.includes('easy') || lower.includes('ready')) {
      resolvedVariant = 'emerald';
    } else if (lower.includes('needs revision') || lower.includes('warning') || lower.includes('medium') || lower.includes('draft')) {
      resolvedVariant = 'amber';
    } else if (lower.includes('rejected') || lower.includes('failed') || lower.includes('hard') || lower.includes('high')) {
      resolvedVariant = 'rose';
    } else if (lower.includes('pending') || lower.includes('info') || lower.includes('low') || lower.includes('archived')) {
      resolvedVariant = 'sky';
    } else {
      resolvedVariant = 'default';
    }
  }

  const sizes = {
    xs: 'text-[10px] px-2 py-0.5 gap-1',
    sm: 'text-xs px-2.5 py-0.5 gap-1.5',
    md: 'text-sm px-3 py-1 gap-2'
  };

  return (
    <span
      className={`${baseStyles} ${variants[resolvedVariant] || variants.default} ${sizes[size] || sizes.sm} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};
