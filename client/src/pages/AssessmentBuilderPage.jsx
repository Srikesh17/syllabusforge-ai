import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  Rocket,
  Eye,
  Download
} from 'lucide-react';
import { assessmentApi } from '../services/assessmentApi';
import { reviewApi } from '../services/reviewApi';
import { ExportDialog } from '../components/assessments/ExportDialog';

export const AssessmentBuilderPage = () => {
  const { assessmentId } = useParams();
  const [detail, setDetail] = useState(null);
  const [meta, setMeta] = useState({ title: '', description: '', subject: '', targetAudience: '', instructions: '' });
  const [items, setItems] = useState([]);
  const [approvedPool, setApprovedPool] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [exportTarget, setExportTarget] = useState(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [detailRes, queueRes] = await Promise.all([
        assessmentApi.getById(assessmentId),
        reviewApi.listQueue({ status: 'approved', limit: 100 })
      ]);
      setDetail(detailRes);
      setMeta({
        title: detailRes.assessment.title || '',
        description: detailRes.assessment.description || '',
        subject: detailRes.assessment.subject || '',
        targetAudience: detailRes.assessment.target_audience || '',
        instructions: detailRes.assessment.instructions || ''
      });
      setItems(
        (detailRes.items || []).map((item) => ({
          questionId: item.question_id,
          marks: Number(item.marks || 1),
          questionText: item.question_text,
          questionType: item.question_type,
          difficulty: item.difficulty,
          topic: item.topic
        }))
      );
      setApprovedPool(queueRes.items || []);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to load assessment builder.' });
    } finally {
      setLoading(false);
    }
  }, [assessmentId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const addQuestion = (q) => {
    if (items.some((i) => i.questionId === q.id)) return;
    setItems((prev) => [
      ...prev,
      {
        questionId: q.id,
        marks: 1,
        questionText: q.question_text,
        questionType: q.question_type,
        difficulty: q.difficulty,
        topic: q.topic
      }
    ]);
  };

  const removeItem = (idx) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const moveItem = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setItems(copy);
  };

  const handleSave = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      await assessmentApi.update(assessmentId, meta);
      await assessmentApi.updateItems(
        assessmentId,
        items.map((i) => ({ questionId: i.questionId, marks: Number(i.marks || 0) }))
      );
      setFeedback({ type: 'success', message: 'Assessment metadata and questions saved.' });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to save assessment.' });
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      await assessmentApi.update(assessmentId, meta);
      await assessmentApi.updateItems(
        assessmentId,
        items.map((i) => ({ questionId: i.questionId, marks: Number(i.marks || 0) }))
      );
      const res = await assessmentApi.publish(assessmentId);
      setFeedback({
        type: 'success',
        message: `Published immutable Version ${res.version.version_number}!`
      });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Publish failed.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading || !detail) {
    return <div className="p-8 text-center text-sm text-slate-400">Loading Assessment Builder...</div>;
  }

  const totalMarks = items.reduce((sum, i) => sum + Number(i.marks || 0), 0);
  const selectedIds = new Set(items.map((i) => i.questionId));
  const availableApproved = approvedPool.filter((q) => !selectedIds.has(q.id));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/app/assessments"
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h2 className="text-lg font-bold text-white">{detail.assessment.title}</h2>
            <p className="text-xs text-slate-400">
              {items.length} question(s) • {totalMarks} total marks
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-100"
          >
            <Save className="w-4 h-4" />
            Save Draft
          </button>
          <button
            type="button"
            disabled={saving || items.length === 0}
            onClick={handlePublish}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 text-xs font-bold"
          >
            <Rocket className="w-4 h-4" />
            Publish Version
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`p-3 rounded-xl border text-xs ${
            feedback.type === 'error'
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
          }`}
        >
          {feedback.message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 space-y-5">
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Assessment Settings
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Title"
                value={meta.title}
                onChange={(e) => setMeta({ ...meta, title: e.target.value })}
                className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
              />
              <input
                type="text"
                placeholder="Subject"
                value={meta.subject}
                onChange={(e) => setMeta({ ...meta, subject: e.target.value })}
                className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
              />
              <input
                type="text"
                placeholder="Target Audience"
                value={meta.targetAudience}
                onChange={(e) => setMeta({ ...meta, targetAudience: e.target.value })}
                className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
              />
              <input
                type="text"
                placeholder="Description"
                value={meta.description}
                onChange={(e) => setMeta({ ...meta, description: e.target.value })}
                className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
              />
            </div>
            <textarea
              rows={2}
              placeholder="Student instructions..."
              value={meta.instructions}
              onChange={(e) => setMeta({ ...meta, instructions: e.target.value })}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
            />
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Selected Questions ({items.length})
            </div>
            {items.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Pick approved questions from the right panel to build this assessment.
              </p>
            ) : (
              <div className="space-y-2">
                {items.map((item, idx) => (
                  <div
                    key={item.questionId}
                    className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-200">
                        #{idx + 1} • {item.questionType.toUpperCase()} • {item.difficulty}
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-1 mt-0.5">{item.questionText}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <input
                        type="number"
                        min="0"
                        step="0.5"
                        value={item.marks}
                        onChange={(e) => {
                          const next = [...items];
                          next[idx] = { ...item, marks: e.target.value };
                          setItems(next);
                        }}
                        className="w-16 px-2 py-1 rounded bg-slate-900 border border-slate-700 text-xs text-slate-100 text-center"
                        title="Marks"
                      />
                      <button
                        type="button"
                        onClick={() => moveItem(idx, -1)}
                        disabled={idx === 0}
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveItem(idx, 1)}
                        disabled={idx === items.length - 1}
                        className="p-1 text-slate-400 hover:text-white disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeItem(idx)}
                        className="p-1 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Approved Question Picker ({availableApproved.length} available)
            </div>
            {availableApproved.length === 0 ? (
              <p className="text-xs text-slate-400">
                No additional approved questions available. Approve more in the Review Queue.
              </p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {availableApproved.map((q) => (
                  <div
                    key={q.id}
                    className="p-2.5 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] text-emerald-400 uppercase font-semibold">
                        {q.question_type} • {q.difficulty}
                      </div>
                      <p className="text-xs text-slate-200 line-clamp-1">{q.question_text}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addQuestion(q)}
                      className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-semibold"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Published Versions ({detail.versions?.length || 0})
            </div>
            {(!detail.versions || detail.versions.length === 0) ? (
              <p className="text-xs text-slate-400">No published versions yet.</p>
            ) : (
              <div className="space-y-2">
                {detail.versions.map((ver) => (
                  <div
                    key={ver.id}
                    className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 flex items-center justify-between gap-2"
                  >
                    <div>
                      <div className="text-xs font-bold text-white">
                        Version {ver.version_number}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {ver.question_count} questions • {Number(ver.total_marks)} marks
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/app/assessment-versions/${ver.id}/preview`}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview
                      </Link>
                      <button
                        type="button"
                        onClick={() => setExportTarget(ver)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-semibold"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Export
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {exportTarget && (
        <ExportDialog
          isOpen={Boolean(exportTarget)}
          onClose={() => setExportTarget(null)}
          versionId={exportTarget.id}
          assessmentTitle={exportTarget.title}
          versionNumber={exportTarget.version_number}
        />
      )}
    </div>
  );
};
