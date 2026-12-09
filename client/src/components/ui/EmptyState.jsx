import React from 'react';
import { HelpCircle } from 'lucide-react';
import { Button } from './Button';
export const EmptyState = ({
  icon: Icon = HelpCircle,
  title = 'No items found',
  description = 'Try adjusting your search filters or generate new items.',
  actionText,
  onAction,
  className = ''
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-12 text-center border border-dashed border-stone-200 rounded-2xl bg-white/30 ${className}`}>
      <div className="w-12 h-12 rounded-full bg-stone-100 flex items-center justify-center text-slate-500 mb-4">
        <Icon className="w-6 h-6 text-slate-700" />
      </div>
      <h3 className="text-base font-semibold text-slate-800">{title}</h3>
      <p className="text-sm text-slate-500 max-w-sm mt-1.5 mb-6">{description}</p>
      {actionText && onAction && (
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
};