import React, { useState, useEffect } from 'react';
import { useParams, NavLink } from 'react-router-dom';
import { ArrowLeft, Loader2, AlertCircle, RotateCcw, Clock, FileText } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { MCQCard } from '../components/questions/MCQCard';
import { DebuggingCard } from '../components/questions/DebuggingCard';
import { generationApi } from '../services/generationApi.js';

export const AssessmentDetailPage = () => {
  const { batchId } = useParams();
  const [batch, setBatch] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retrying, setRetrying] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await generationApi.getQuestions(batchId);
      setBatch(res.batch);
      setQuestions(res.questions || []);
    } catch (err) {
      setError(err.message || 'Failed to load assessment batch.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [batchId]);

  const handleRetry = async () => {
    setRetrying(true);
    try {
      await generationApi.retry(batchId);
      await loadData();
    } catch (err) {
      setError(err.message || 'Retry failed.');
    } finally {
      setRetrying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  if (error || !batch) {
    return (
      <div className="space-y-4">
        <NavLink to="/app/generations">
          <Button variant="ghost" size="sm" leftIcon={ArrowLeft}>
            Back to Generation History
          </Button>
        </NavLink>
        <Card className="p-6 text-center text-rose-300 text-sm">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto mb-2" />
          <p>{error || 'Assessment batch not found.'}</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200">
        <div className="flex items-center gap-3">
          <NavLink to="/app/generations">
            <Button variant="ghost" size="sm" className="px-2">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </NavLink>
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              {batch.assessment_title}
              <Badge variant={batch.status === 'completed' ? 'emerald' : batch.status === 'failed' ? 'rose' : 'amber'} size="xs">
                {batch.status}
              </Badge>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Source: {batch.document_title || 'Document'} (v{batch.document_version}) • Created {new Date(batch.created_at).toLocaleString()}
            </p>
          </div>
        </div>

        {batch.status === 'failed' && (
          <Button variant="outline" size="sm" onClick={handleRetry} isLoading={retrying} leftIcon={RotateCcw}>
            Retry Generation
          </Button>
        )}
      </div>

      <Card className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex items-center gap-1.5 text-slate-700">
            <FileText className="w-4 h-4 text-indigo-600" />
            Generated: <strong className="text-slate-900">{batch.generated_count}</strong> / {batch.requested_count}
          </span>
          <span className="text-slate-500">
            Type: <strong className="text-slate-800">{batch.configuration?.questionType}</strong>
          </span>
          <span className="text-slate-500">
            Difficulty: <strong className="text-slate-800">{batch.configuration?.difficulty}</strong>
          </span>
          <span className="text-slate-500">
            Bloom's: <strong className="text-slate-800">{batch.configuration?.bloomLevel}</strong>
          </span>
          {batch.latency_ms && (
            <span className="flex items-center gap-1 text-slate-500 font-mono">
              <Clock className="w-3.5 h-3.5" /> {(batch.latency_ms / 1000).toFixed(1)}s
            </span>
          )}
        </div>
        <span className="text-amber-300 font-medium">
          AI-generated questions require review before use.
        </span>
      </Card>

      {questions.length === 0 ? (
        <Card className="p-8 text-center text-slate-500 text-sm">
          No questions were persisted for this generation batch.
        </Card>
      ) : (
        <div className="space-y-4">
          {questions.map((q, idx) =>
            q.question_type === 'debugging' ? (
              <DebuggingCard key={q.id} question={q} index={idx} />
            ) : (
              <MCQCard key={q.id} question={q} index={idx} />
            )
          )}
        </div>
      )}
    </div>
  );
};
