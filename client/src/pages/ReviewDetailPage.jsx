import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
  BookOpen,
  Clock,
  FileEdit
} from 'lucide-react';
import { reviewApi } from '../services/reviewApi';

function buildEditableSnapshot(question) {
  if (!question) return null;
  return {
    questionType: question.question_type,
    questionText: question.question_text || '',
    difficulty: question.difficulty || 'medium',
    bloomLevel: question.bloom_level || 'understand',
    topic: question.topic || '',
    tags: Array.isArray(question.tags) ? question.tags : [],
    questionData: question.question_data || {},
    explanation: question.explanation || '',
    sourceEvidence: Array.isArray(question.source_evidence) ? question.source_evidence : []
  };
}

export const ReviewDetailPage = () => {
  const { questionId } = useParams();
  const [detail, setDetail] = useState(null);
  const [formSnapshot, setFormSnapshot] = useState(null);
  const [editReason, setEditReason] = useState('');
  const [draftVersion, setDraftVersion] = useState(null);
  const [draftStatus, setDraftStatus] = useState('');
  const [decisionNotes, setDecisionNotes] = useState('');
  const [decisionReason, setDecisionReason] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const sessionIdRef = useRef(null);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    try {
      const data = await reviewApi.getDetail(questionId);
      setDetail(data);
      if (data.draft?.draft_snapshot) {
        setFormSnapshot(data.draft.draft_snapshot);
        setEditReason(data.draft.edit_reason || '');
        setDraftVersion(data.draft.version);
        setDraftStatus('Loaded saved draft');
      } else {
        setFormSnapshot(buildEditableSnapshot(data.question));
        setDraftVersion(null);
        setDraftStatus('');
      }
      if (data.reviewState?.review_status === 'pending_review') {
        await reviewApi.startReview(questionId);
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to load review workspace.' });
    } finally {
      setLoading(false);
    }
  }, [questionId]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  useEffect(() => {
    let active = true;
    let intervalId = null;

    const initSession = async () => {
      try {
        const res = await reviewApi.startSession(questionId);
        if (!active) return;
        sessionIdRef.current = res.session?.id || null;
        if (sessionIdRef.current) {
          intervalId = setInterval(() => {
            if (document.visibilityState === 'visible' && sessionIdRef.current) {
              reviewApi.heartbeat(sessionIdRef.current, 30).catch(() => {});
            }
          }, 30000);
        }
      } catch {
      }
    };

    initSession();

    return () => {
      active = false;
      if (intervalId) clearInterval(intervalId);
      if (sessionIdRef.current) {
        reviewApi.endSession(sessionIdRef.current).catch(() => {});
      }
    };
  }, [questionId]);

  const handleSaveDraft = async () => {
    if (!detail?.activeRevision?.id || !formSnapshot) return;
    setDraftStatus('Saving draft...');
    try {
      const res = await reviewApi.saveDraft(questionId, {
        baseRevisionId: detail.activeRevision.id,
        draftSnapshot: formSnapshot,
        editReason,
        expectedVersion: draftVersion || undefined
      });
      setDraftVersion(res.draft.version);
      setDraftStatus(`Draft saved (v${res.draft.version})`);
    } catch (err) {
      setDraftStatus(err.message || 'Draft save failed');
    }
  };

  const handleCommitRevision = async (e) => {
    e.preventDefault();
    if (editReason.trim().length < 3) {
      setFeedback({ type: 'error', message: 'Please provide an edit reason (at least 3 characters).' });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await reviewApi.commitRevision(questionId, {
        snapshot: formSnapshot,
        editReason: editReason.trim(),
        baseRevisionId: detail?.activeRevision?.id
      });
      setEditReason('');
      setDraftVersion(null);
      setDraftStatus('');
      setFeedback({ type: 'success', message: 'Human revision committed and active revision updated.' });
      await loadDetail();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to commit revision.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDecision = async (action) => {
    setSaving(true);
    setFeedback(null);
    try {
      if (action === 'approve') {
        await reviewApi.approve(questionId, { notes: decisionNotes });
        setFeedback({ type: 'success', message: 'Question approved for assessment publishing.' });
      } else if (action === 'reject') {
        await reviewApi.reject(questionId, { reason: decisionReason, notes: decisionNotes });
        setFeedback({ type: 'success', message: 'Question rejected.' });
      } else if (action === 'request_changes') {
        await reviewApi.requestChanges(questionId, { reason: decisionReason, notes: decisionNotes });
        setFeedback({ type: 'success', message: 'Changes requested.' });
      } else if (action === 'reopen') {
        await reviewApi.reopen(questionId, { notes: decisionNotes });
        setFeedback({ type: 'success', message: 'Review reopened.' });
      }
      setDecisionReason('');
      await loadDetail();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Review action failed.' });
    } finally {
      setSaving(false);
    }
  };

  const handleIssueDisposition = async (issueId, disposition) => {
    let reason = '';
    if (disposition === 'dismissed_with_reason') {
      reason = window.prompt('Enter reason for dismissing this audit issue:') || '';
      if (reason.trim().length < 3) return;
    }
    try {
      await reviewApi.updateIssueDisposition(issueId, { disposition, reason });
      await loadDetail();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to update issue disposition.' });
    }
  };

  if (loading || !detail || !formSnapshot) {
    return <div className="p-8 text-center text-sm text-slate-400">Loading SME Review Workspace...</div>;
  }

  const { question, reviewState, activeRevision, revisions, decisions, sourceSnapshot, latestAuditReport, auditIssues, approvalEligibility } = detail;
  const sections = sourceSnapshot?.source_sections || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            to="/app/reviews"
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">SME Review Workspace</h2>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-emerald-300 border border-slate-700 capitalize">
                {(reviewState?.review_status || 'pending_review').replace('_', ' ')}
              </span>
              {activeRevision && (
                <span className="text-xs font-mono text-slate-400">
                  Rev #{activeRevision.revision_number} ({activeRevision.revision_origin})
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 flex items-center gap-3 mt-0.5">
              <span>Document: {sourceSnapshot?.document_title || 'Source'}</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Active Review: {Math.round((reviewState?.active_review_seconds || 0) / 60)}m
              </span>
              {draftStatus && <span className="text-emerald-400">{draftStatus}</span>}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSaveDraft}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200"
        >
          <Save className="w-3.5 h-3.5" />
          Save Draft
        </button>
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

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-3 space-y-4">
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              <BookOpen className="w-4 h-4 text-emerald-400" />
              Source Evidence
            </div>
            {(formSnapshot.sourceEvidence || []).map((ev, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 text-xs space-y-1">
                <div className="font-mono text-[11px] text-emerald-400">Section: {ev.sectionId}</div>
                <p className="text-slate-300 italic">"{ev.quote}"</p>
              </div>
            ))}
            {sections.length > 0 && (
              <div className="pt-2 border-t border-slate-800 space-y-2 max-h-80 overflow-y-auto">
                <div className="text-[11px] font-semibold uppercase text-slate-400">Source Material</div>
                {sections.map((sec, i) => (
                  <div key={i} className="p-2.5 rounded bg-slate-950/50 border border-slate-800/70 text-xs">
                    <div className="font-semibold text-slate-200">{sec.heading || sec.sectionId}</div>
                    <p className="text-slate-400 mt-1 whitespace-pre-wrap">{sec.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <form onSubmit={handleCommitRevision} className="xl:col-span-5 space-y-4">
          <div className="p-5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                <FileEdit className="w-4 h-4 text-emerald-400" />
                Question Editor ({question.question_type.toUpperCase()})
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Question Prompt</label>
              <textarea
                rows={3}
                value={formSnapshot.questionText}
                onChange={(e) => setFormSnapshot({ ...formSnapshot, questionText: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Difficulty</label>
                <select
                  value={formSnapshot.difficulty}
                  onChange={(e) => setFormSnapshot({ ...formSnapshot, difficulty: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Bloom Level</label>
                <select
                  value={formSnapshot.bloomLevel}
                  onChange={(e) => setFormSnapshot({ ...formSnapshot, bloomLevel: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                >
                  {['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'].map((b) => (
                    <option key={b} value={b}>{b}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Topic</label>
                <input
                  type="text"
                  value={formSnapshot.topic}
                  onChange={(e) => setFormSnapshot({ ...formSnapshot, topic: e.target.value })}
                  className="w-full px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200"
                />
              </div>
            </div>

            {formSnapshot.questionType === 'mcq' ? (
              <div className="space-y-2.5">
                <label className="block text-xs font-medium text-slate-400">Options & Correct Answer</label>
                {(formSnapshot.questionData?.options || []).map((opt, idx) => (
                  <div key={opt.id} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="correctOptionId"
                      checked={formSnapshot.questionData?.correctOptionId === opt.id}
                      onChange={() =>
                        setFormSnapshot({
                          ...formSnapshot,
                          questionData: { ...formSnapshot.questionData, correctOptionId: opt.id }
                        })
                      }
                    />
                    <span className="text-xs font-bold text-slate-300 w-5">{opt.id}.</span>
                    <input
                      type="text"
                      value={opt.text}
                      onChange={(e) => {
                        const nextOpts = [...formSnapshot.questionData.options];
                        nextOpts[idx] = { ...opt, text: e.target.value };
                        setFormSnapshot({
                          ...formSnapshot,
                          questionData: { ...formSnapshot.questionData, options: nextOpts }
                        });
                      }}
                      className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Buggy Code</label>
                  <textarea
                    rows={4}
                    value={formSnapshot.questionData?.buggyCode || ''}
                    onChange={(e) =>
                      setFormSnapshot({
                        ...formSnapshot,
                        questionData: { ...formSnapshot.questionData, buggyCode: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Expected Behavior</label>
                  <input
                    type="text"
                    value={formSnapshot.questionData?.expectedBehavior || ''}
                    onChange={(e) =>
                      setFormSnapshot({
                        ...formSnapshot,
                        questionData: { ...formSnapshot.questionData, expectedBehavior: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Bug Description</label>
                  <textarea
                    rows={2}
                    value={formSnapshot.questionData?.bugDescription || ''}
                    onChange={(e) =>
                      setFormSnapshot({
                        ...formSnapshot,
                        questionData: { ...formSnapshot.questionData, bugDescription: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1">Corrected Code</label>
                  <textarea
                    rows={4}
                    value={formSnapshot.questionData?.correctedCode || ''}
                    onChange={(e) =>
                      setFormSnapshot({
                        ...formSnapshot,
                        questionData: { ...formSnapshot.questionData, correctedCode: e.target.value }
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs font-mono text-slate-100"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Explanation</label>
              <textarea
                rows={3}
                value={formSnapshot.explanation}
                onChange={(e) => setFormSnapshot({ ...formSnapshot, explanation: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
              />
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-2.5">
              <label className="block text-xs font-medium text-slate-300">
                Edit Reason (creates immutable human revision)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Describe your manual edit..."
                  value={editReason}
                  onChange={(e) => setEditReason(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-indigo-500 hover:bg-indigo-400 text-white text-xs font-bold shrink-0"
                >
                  Commit Edit
                </button>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Revision History ({revisions.length})
            </div>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {revisions.map((rev) => (
                <div
                  key={rev.id}
                  className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                    rev.id === activeRevision?.id
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                      : 'bg-slate-950/60 border-slate-800 text-slate-300'
                  }`}
                >
                  <div>
                    <span className="font-mono font-bold">Rev #{rev.revision_number}</span>{' '}
                    <span className="text-slate-400">({rev.revision_origin})</span>
                    {rev.edit_reason && <div className="text-[11px] text-slate-400 mt-0.5">{rev.edit_reason}</div>}
                  </div>
                  {rev.id === activeRevision?.id && (
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                      Active
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </form>

        <div className="xl:col-span-4 space-y-4">
          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                AI Quality Audit
              </div>
              {latestAuditReport && (
                <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-emerald-300">
                  {latestAuditReport.overall_score}/100 ({latestAuditReport.quality_outcome})
                </span>
              )}
            </div>

            {!latestAuditReport ? (
              <p className="text-xs text-slate-400">
                No completed audit report for this active revision yet.
              </p>
            ) : auditIssues.length === 0 ? (
              <p className="text-xs text-emerald-300">No audit issues flagged for this revision.</p>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto">
                {auditIssues.map((issue) => (
                  <div key={issue.id} className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span
                        className={`uppercase font-bold text-[10px] px-2 py-0.5 rounded ${
                          issue.severity === 'critical'
                            ? 'bg-rose-500/20 text-rose-300'
                            : issue.severity === 'major'
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {issue.severity} - {issue.category}
                      </span>
                      <span className="text-[11px] text-slate-400 capitalize">
                        {issue.disposition.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <p className="text-slate-200">{issue.description}</p>
                    {issue.suggested_fix && (
                      <p className="text-[11px] text-slate-400">Fix: {issue.suggested_fix}</p>
                    )}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleIssueDisposition(issue.id, 'fixed_by_human')}
                        className="px-2 py-1 rounded bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-[11px]"
                      >
                        Mark Fixed
                      </button>
                      <button
                        type="button"
                        onClick={() => handleIssueDisposition(issue.id, 'dismissed_with_reason')}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px]"
                      >
                        Dismiss
                      </button>
                      <button
                        type="button"
                        onClick={() => handleIssueDisposition(issue.id, 'acknowledged')}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px]"
                      >
                        Acknowledge
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Educator Decision
            </div>

            {!approvalEligibility.eligible && (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 space-y-1">
                <div className="font-semibold">Approval Blocked:</div>
                {approvalEligibility.blockingReasons.map((r, i) => (
                  <div key={i}>• {r}</div>
                ))}
              </div>
            )}

            <textarea
              rows={2}
              placeholder="Reviewer notes (optional)..."
              value={decisionNotes}
              onChange={(e) => setDecisionNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
            />
            <input
              type="text"
              placeholder="Reason (required for Reject / Request Changes)..."
              value={decisionReason}
              onChange={(e) => setDecisionReason(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100"
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={saving || !approvalEligibility.eligible}
                onClick={() => handleDecision('approve')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 text-xs font-bold"
              >
                <CheckCircle2 className="w-4 h-4" />
                Approve
              </button>
              <button
                type="button"
                disabled={saving || decisionReason.trim().length < 5}
                onClick={() => handleDecision('request_changes')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 text-amber-300 border border-amber-500/30 text-xs font-semibold"
              >
                <AlertTriangle className="w-4 h-4" />
                Request Changes
              </button>
              <button
                type="button"
                disabled={saving || decisionReason.trim().length < 5}
                onClick={() => handleDecision('reject')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 disabled:opacity-40 text-rose-300 border border-rose-500/30 text-xs font-semibold"
              >
                <XCircle className="w-4 h-4" />
                Reject
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDecision('reopen')}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
              >
                <RotateCcw className="w-4 h-4" />
                Reopen
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Decision Log ({decisions.length})
            </div>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {decisions.map((dec) => (
                <div key={dec.id} className="p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200 capitalize">
                      {dec.decision_action.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(dec.created_at).toLocaleString()}
                    </span>
                  </div>
                  {dec.reason && <div className="text-slate-300 mt-1">{dec.reason}</div>}
                  {dec.notes && <div className="text-slate-400 mt-0.5">{dec.notes}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
