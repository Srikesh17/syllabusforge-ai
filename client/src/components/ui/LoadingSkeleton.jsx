import React from 'react';
export const LoadingSkeleton = ({ count = 3, type = 'card', className = '' }) => {
  return (
    <div className={`space-y-4 animate-pulse ${className}`}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i}>
          {type === 'card' ? (
            <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
              <div className="flex justify-between items-center">
                <div className="h-4 bg-stone-100 rounded w-1/4"></div>
                <div className="h-4 bg-stone-100 rounded w-16"></div>
              </div>
              <div className="h-6 bg-stone-100 rounded w-3/4"></div>
              <div className="space-y-2 pt-2">
                <div className="h-3 bg-stone-100/70 rounded w-full"></div>
                <div className="h-3 bg-stone-100/70 rounded w-5/6"></div>
              </div>
            </div>
          ) : (
            <div className="h-10 bg-white border border-stone-200 rounded-lg w-full"></div>
          )}
        </div>
      ))}
    </div>
  );
};