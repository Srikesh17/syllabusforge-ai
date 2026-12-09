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
    default: 'bg-stone-100 text-slate-700 border border-stone-200',
    emerald: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    teal: 'bg-teal-50 text-teal-700 border border-teal-200',
    amber: 'bg-amber-50 text-amber-800 border border-amber-200',
    rose: 'bg-rose-50 text-rose-700 border border-rose-200',
    sky: 'bg-sky-50 text-sky-700 border border-sky-200',
    purple: 'bg-purple-50 text-purple-700 border border-purple-200',
    indigo: 'bg-indigo-50 text-indigo-700 border border-indigo-200'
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
