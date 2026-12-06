import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Download, Eye, KeyRound } from 'lucide-react';
import { assessmentApi } from '../services/assessmentApi';
import { ExportDialog } from '../components/assessments/ExportDialog';

export const AssessmentPreviewPage = () => {
  const { versionId } = useParams();
  const [variant, setVariant] = useState('student');
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exportOpen, setExportOpen] = useState(false);

  const loadPreview = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await assessmentApi.previewVersion(versionId, variant);
      setPreview(data.preview);
    } catch (err) {
      setError(err.message || 'Failed to load assessment preview.');
    } finally {
      setLoading(false);
    }
  }, [versionId, variant]);

  useEffect(() => {
    loadPreview();
  }, [loadPreview]);

  if (loading && !preview) {
    return <div className="p-8 text-center text-sm text-slate-400">Loading Assessment Preview...</div>;
  }

  if (error) {
    return (
      <div className="p-6 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-300">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to={`/app/assessments/${preview.assessmentId}`}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h2 className="text-lg font-bold text-white">
              {preview.title} (v{preview.versionNumber})
            </h2>
            <p className="text-xs text-slate-400">
              {preview.questionCount} questions • {preview.totalMarks} total marks
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-slate-900 border border-slate-800 p-1">
            <button
              type="button"
              onClick={() => setVariant('student')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                variant === 'student'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              Student Paper
            </button>
            <button
              type="button"
              onClick={() => setVariant('educator')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                variant === 'educator'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              Educator Answer Key
            </button>
          </div>

          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-6">
        <div className="border-b border-slate-800 pb-5 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white">{preview.title}</h3>
            <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-800 text-emerald-300">
              {variant === 'educator' ? 'EDUCATOR KEY' : 'STUDENT PAPER'}
            </span>
          </div>
          {(preview.subject || preview.targetAudience) && (
            <div className="text-xs text-slate-400">
              {[preview.subject, preview.targetAudience].filter(Boolean).join(' • ')}
            </div>
          )}
          {preview.description && <p className="text-sm text-slate-300">{preview.description}</p>}
          {preview.instructions && (
            <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-xs text-slate-300">
              <span className="font-semibold text-white">Instructions: </span>
              {preview.instructions}
            </div>
          )}
        </div>

        <div className="space-y-6">
          {preview.items.map((item) => (
            <div key={item.position} className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="text-sm font-semibold text-white">
                  Q{item.position}. {item.questionText}
                </div>
                <span className="shrink-0 text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {item.marks} mark{item.marks === 1 ? '' : 's'}
                </span>
              </div>

              {item.questionType === 'mcq' ? (
                <div className="space-y-1.5 pl-4">
                  {(item.questionData?.options || []).map((opt) => {
                    const isCorrect =
                      variant === 'educator' && item.questionData?.correctOptionId === opt.id;
                    return (
                      <div
                        key={opt.id}
                        className={`text-xs px-3 py-1.5 rounded-lg border ${
                          isCorrect
                            ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 font-semibold'
                            : 'bg-slate-900/50 border-slate-800/60 text-slate-300'
                        }`}
                      >
                        {opt.id}. {opt.text}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2 pl-2">
                  <div className="text-xs text-slate-400">Language: {item.questionData?.language}</div>
                  <pre className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-200 overflow-x-auto">
                    {item.questionData?.buggyCode}
                  </pre>
                  {item.questionData?.expectedBehavior && (
                    <div className="text-xs text-slate-300">
                      <span className="font-semibold">Expected Behavior: </span>
                      {item.questionData.expectedBehavior}
                    </div>
                  )}
                  {variant === 'educator' && (
                    <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-1.5 text-xs">
                      <div className="font-semibold text-emerald-300">
                        Bug: {item.questionData?.bugDescription}
                      </div>
                      <pre className="p-2 rounded bg-slate-950 font-mono text-emerald-200 overflow-x-auto">
                        {item.questionData?.correctedCode}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {variant === 'educator' && item.explanation && (
                <div className="text-xs text-slate-400 border-t border-slate-800/80 pt-2">
                  <span className="font-semibold text-slate-300">Explanation: </span>
                  {item.explanation}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <ExportDialog
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        versionId={versionId}
        assessmentTitle={preview.title}
        versionNumber={preview.versionNumber}
      />
    </div>
  );
};
