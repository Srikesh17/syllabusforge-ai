import React from 'react';

export const Card = ({
  children,
  className = '',
  hover = false,
  glow = false,
  ...props
}) => {
  return (
    <div
      className={`bg-slate-900/80 border border-slate-800/90 rounded-xl p-5 shadow-sm ${
        hover ? 'transition-all duration-200 hover:border-slate-700 hover:shadow-md' : ''
      } ${glow ? 'shadow-emerald-950/20 border-emerald-900/40' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader = ({ children, className = '', ...props }) => (
  <div className={`flex items-center justify-between pb-4 border-b border-slate-800/80 mb-4 ${className}`} {...props}>
    {children}
  </div>
);

export const CardTitle = ({ children, className = '', ...props }) => (
  <h3 className={`text-base font-semibold text-slate-100 flex items-center gap-2 ${className}`} {...props}>
    {children}
  </h3>
);

export const CardDescription = ({ children, className = '', ...props }) => (
  <p className={`text-xs text-slate-400 mt-1 ${className}`} {...props}>
    {children}
  </p>
);

export const CardContent = ({ children, className = '', ...props }) => (
  <div className={`space-y-4 ${className}`} {...props}>
    {children}
  </div>
);
