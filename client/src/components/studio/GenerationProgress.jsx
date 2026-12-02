import React from 'react';
import { Loader2, CheckCircle2, AlertTriangle, XCircle, RotateCcw } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

export const GenerationProgress = ({ stage, status, error, warnings, onRetry, isRetrying }) => {
  if (!stage && !status) return null;

  if (stage === 'submitting' || stage === 'generating') {
    return (
      <Card className="p-5 border-emerald-500/30 bg-emerald-500/5">
        <div className="flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-emerald-400 animate-spin shrink-0" />
          <div>
            <p className="text-sm font-semibold text-slate-100">
              {stage === 'submitting' ? 'Submitting generation request...' : 'Generating and validating questions...'}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              Constructing source-grounded questions and verifying schema constraints.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (status === 'insufficient_source') {
    return (
      <Card className="p-5 border-amber-500/30 bg-amber-500/5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="text-sm font-semibold text-amber-200">Insufficient Source Material</p>
            <p className="text-slate-300">
              {warnings?.[0] || 'The supplied source document does not contain enough information to support the requested assessment.'}
            </p>
          </div>
        </div>
      </Card>
    );
  }

  if (status === 'failed' || error) {
    return (
      <Card className="p-5 border-rose-500/30 bg-rose-500/5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <XCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-xs space-y-1">
              <p className="text-sm font-semibold text-rose-200">Generation Failed</p>
              <p className="text-slate-300">
                {error || warnings?.[0] || 'Unable to generate valid questions for this batch.'}
              </p>
            </div>
          </div>
          {onRetry && (
            <Button
              variant="outline"
              size="sm"
              onClick={onRetry}
              isLoading={isRetrying}
              leftIcon={RotateCcw}
              className="shrink-0"
            >
              Retry
            </Button>
          )}
        </div>
      </Card>
    );
  }

  if (status === 'completed') {
    return (
      <Card className="p-4 border-emerald-500/30 bg-emerald-500/5">
        <div className="flex items-center gap-2.5 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="font-medium">
            Assessment ready. AI-generated questions require educator review before use.
          </span>
        </div>
      </Card>
    );
  }

  return null;
};
