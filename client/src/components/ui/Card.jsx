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
      className={`bg-white border border-stone-200 rounded-xl p-5 shadow-sm ${
        hover ? 'transition-all duration-200 hover:border-indigo-300 hover:shadow-md' : ''
      } ${glow ? 'ring-1 ring-indigo-500/20 border-indigo-200 shadow-md' : ''} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
export const CardHeader = ({ children, className = '', ...props }) => (
  <div className={`flex items-center justify-between pb-4 border-b border-stone-200 mb-4 ${className}`} {...props}>
    {children}
  </div>
);
export const CardTitle = ({ children, className = '', ...props }) => (
  <h3 className={`text-base font-semibold text-slate-900 flex items-center gap-2 ${className}`} {...props}>
    {children}
  </h3>
);
export const CardDescription = ({ children, className = '', ...props }) => (
  <p className={`text-xs text-slate-500 mt-1 ${className}`} {...props}>
    {children}
  </p>
);
export const CardContent = ({ children, className = '', ...props }) => (
  <div className={`space-y-4 ${className}`} {...props}>
    {children}
  </div>
);
