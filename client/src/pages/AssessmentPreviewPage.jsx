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
    return <div className="p-8 text-center text-sm text-slate-500">Loading Assessment Preview...</div>;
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
            className="p-2 rounded-lg bg-white border border-stone-200 text-slate-700 hover:text-slate-900"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {preview.title} (v{preview.versionNumber})
            </h2>
            <p className="text-xs text-slate-500">
              {preview.questionCount} questions • {preview.totalMarks} total marks
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg bg-white border border-stone-200 p-1">
            <button
              type="button"
              onClick={() => setVariant('student')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                variant === 'student'
                  ? 'bg-indigo-600 text-slate-900'
                  : 'text-slate-700 hover:text-slate-900'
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
                  ? 'bg-indigo-600 text-slate-900'
                  : 'text-slate-700 hover:text-slate-900'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              Educator Answer Key
            </button>
          </div>

          <button
            type="button"
            onClick={() => setExportOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-slate-900 text-xs font-bold"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      <div className="p-6 sm:p-8 rounded-2xl bg-white border border-stone-200 space-y-6">
        <div className="border-b border-stone-200 pb-5 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-slate-900">{preview.title}</h3>
            <span className="text-xs font-mono px-2.5 py-1 rounded bg-stone-100 text-indigo-700">
              {variant === 'educator' ? 'EDUCATOR KEY' : 'STUDENT PAPER'}
            </span>
          </div>
          {(preview.subject || preview.targetAudience) && (
            <div className="text-xs text-slate-500">
              {[preview.subject, preview.targetAudience].filter(Boolean).join(' • ')}
            </div>
          )}
          {preview.description && <p className="text-sm text-slate-700">{preview.description}</p>}
          {preview.instructions && (
            <div className="p-3 rounded-lg bg-stone-50 border border-stone-200 text-xs text-slate-700">
              <span className="font-semibold text-slate-900">Instructions: </span>
              {preview.instructions}
            </div>
          )}
        </div>

        <div className="space-y-6">
          {preview.items.map((item) => (
            <div key={item.position} className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="text-sm font-semibold text-slate-900">
                  Q{item.position}. {item.questionText}
                </div>
                <span className="shrink-0 text-xs font-mono px-2 py-0.5 rounded bg-stone-100 text-slate-700">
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
                            ? 'bg-indigo-600/10 border-indigo-500/40 text-indigo-700 font-semibold'
                            : 'bg-stone-50 border-stone-200/60 text-slate-700'
                        }`}
                      >
                        {opt.id}. {opt.text}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="space-y-2 pl-2">
                  <div className="text-xs text-slate-500">Language: {item.questionData?.language}</div>
                  <pre className="p-3 rounded-lg bg-white border border-stone-200 text-xs font-mono text-slate-800 overflow-x-auto">
                    {item.questionData?.buggyCode}
                  </pre>
                  {item.questionData?.expectedBehavior && (
                    <div className="text-xs text-slate-700">
                      <span className="font-semibold">Expected Behavior: </span>
                      {item.questionData.expectedBehavior}
                    </div>
                  )}
                  {variant === 'educator' && (
                    <div className="p-3 rounded-lg bg-indigo-600/10 border border-indigo-500/30 space-y-1.5 text-xs">
                      <div className="font-semibold text-indigo-700">
                        Bug: {item.questionData?.bugDescription}
                      </div>
                      <pre className="p-2 rounded bg-white font-mono text-indigo-800 overflow-x-auto">
                        {item.questionData?.correctedCode}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {variant === 'educator' && item.explanation && (
                <div className="text-xs text-slate-500 border-t border-stone-200 pt-2">
                  <span className="font-semibold text-slate-700">Explanation: </span>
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
