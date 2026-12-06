import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Search,
  ArrowRight,
  CheckSquare,
  Square,
  FileEdit
} from 'lucide-react';
import { reviewApi } from '../services/reviewApi';

const STATUS_BADGES = {
  pending_review: 'bg-slate-800 text-slate-300 border-slate-700',
  in_review: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
  approved: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
  rejected: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
  changes_requested: 'bg-amber-500/10 text-amber-300 border-amber-500/30'
};

const STATUS_LABELS = {
  pending_review: 'Pending Review',
  in_review: 'In Review',
  approved: 'Approved',
  rejected: 'Rejected',
  changes_requested: 'Changes Requested'
};

export const HumanReviewPage = () => {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({
    status: 'all',
    verdict: 'all',
    questionType: 'all',
    difficulty: 'all',
    search: ''
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkReason, setBulkReason] = useState('');
  const [bulkFeedback, setBulkFeedback] = useState(null);
  const [bulkProcessing, setBulkProcessing] = useState(false);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    try {
      const data = await reviewApi.listQueue({ ...filters, page, limit: 20 });
      setItems(data.items || []);
      setSummary(data.summary || null);
      setPagination(data.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setBulkFeedback({ type: 'error', message: err.message || 'Failed to load review queue.' });
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  const toggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === items.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((item) => item.id));
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedIds.length === 0) return;
    if ((action === 'reject' || action === 'request_changes') && bulkReason.trim().length < 5) {
      setBulkFeedback({
        type: 'error',
        message: 'Please provide a reason of at least 5 characters for rejecting or requesting changes.'
      });
      return;
    }
    setBulkProcessing(true);
    setBulkFeedback(null);
    try {
      const result = await reviewApi.bulkAction({
        questionIds: selectedIds,
        action,
        reason: bulkReason.trim(),
        notes: bulkReason.trim()
      });
      setBulkFeedback({
        type: result.failedCount > 0 ? 'warning' : 'success',
        message: `Processed ${result.totalCount} item(s): ${result.succeededCount} succeeded, ${result.failedCount} blocked/failed.`
      });
      setSelectedIds([]);
      setBulkReason('');
      await loadQueue();
    } catch (err) {
      setBulkFeedback({ type: 'error', message: err.message || 'Bulk action failed.' });
    } finally {
      setBulkProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white">Human-in-the-Loop Review Queue</h2>
          <p className="text-sm text-slate-400">
            Inspect AI-audited questions, make manual edits, resolve issues, and grant final educator approval.
          </p>
        </div>
        <Link
          to="/app/assessments"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors"
        >
          Go to Assessments
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {summary && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Pending Review', val: summary.pending_review, color: 'text-slate-200' },
            { label: 'In Review', val: summary.in_review, color: 'text-sky-400' },
            { label: 'Changes Requested', val: summary.changes_requested, color: 'text-amber-400' },
            { label: 'Approved', val: summary.approved, color: 'text-emerald-400' },
            { label: 'Rejected', val: summary.rejected, color: 'text-rose-400' },
            { label: 'Human Edited', val: summary.edited_by_human, color: 'text-indigo-400' }
          ].map((stat) => (
            <div key={stat.label} className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800">
              <div className="text-xs text-slate-400">{stat.label}</div>
              <div className={`text-xl font-bold mt-1 ${stat.color}`}>{stat.val}</div>
            </div>
          ))}
        </div>
      )}

      <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search question text, topic, or batch..."
            value={filters.search}
            onChange={(e) => {
              setPage(1);
              setFilters((f) => ({ ...f, search: e.target.value }));
            }}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <select
          value={filters.status}
          onChange={(e) => {
            setPage(1);
            setFilters((f) => ({ ...f, status: e.target.value }));
          }}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200"
        >
          <option value="all">All Review Statuses</option>
          <option value="pending_review">Pending Review</option>
          <option value="in_review">In Review</option>
          <option value="changes_requested">Changes Requested</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>

        <select
          value={filters.verdict}
          onChange={(e) => {
            setPage(1);
            setFilters((f) => ({ ...f, verdict: e.target.value }));
          }}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200"
        >
          <option value="all">All Audit Verdicts</option>
          <option value="pass">Audit Passed</option>
          <option value="needs_review">Needs Revision</option>
          <option value="critical_issue">Critical Issues</option>
        </select>

        <select
          value={filters.questionType}
          onChange={(e) => {
            setPage(1);
            setFilters((f) => ({ ...f, questionType: e.target.value }));
          }}
          className="px-3 py-2 rounded-lg bg-slate-950 border border-slate-800 text-sm text-slate-200"
        >
          <option value="all">All Types</option>
          <option value="mcq">MCQ</option>
          <option value="debugging">Debugging</option>
        </select>
      </div>

      {selectedIds.length > 0 && (
        <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="text-sm font-medium text-emerald-200">
            {selectedIds.length} question(s) selected for bulk review
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Reason or reviewer note (required for reject/changes)..."
              value={bulkReason}
              onChange={(e) => setBulkReason(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-100 w-64"
            />
            <button
              type="button"
              disabled={bulkProcessing}
              onClick={() => handleBulkAction('approve')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Bulk Approve
            </button>
            <button
              type="button"
              disabled={bulkProcessing}
              onClick={() => handleBulkAction('request_changes')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-semibold"
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              Request Changes
            </button>
            <button
              type="button"
              disabled={bulkProcessing}
              onClick={() => handleBulkAction('reject')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-semibold"
            >
              <XCircle className="w-3.5 h-3.5" />
              Bulk Reject
            </button>
          </div>
        </div>
      )}

      {bulkFeedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs ${
            bulkFeedback.type === 'error'
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              : bulkFeedback.type === 'warning'
                ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
          }`}
        >
          {bulkFeedback.message}
        </div>
      )}

      <div className="rounded-xl bg-slate-900/70 border border-slate-800 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={toggleSelectAll}
            className="inline-flex items-center gap-2 text-xs text-slate-300 hover:text-white"
          >
            {items.length > 0 && selectedIds.length === items.length ? (
              <CheckSquare className="w-4 h-4 text-emerald-400" />
            ) : (
              <Square className="w-4 h-4 text-slate-500" />
            )}
            Select all on page ({items.length})
          </button>
          <span className="text-xs text-slate-400">{pagination.total} total questions</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Loading review queue...</div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-400">
            No questions match your current review filters.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {items.map((item) => {
              const isSelected = selectedIds.includes(item.id);
              const badgeClass = STATUS_BADGES[item.review_status] || STATUS_BADGES.pending_review;
              return (
                <div
                  key={item.id}
                  className="p-4 hover:bg-slate-900 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleSelect(item.id)}
                      className="mt-1 text-slate-400 hover:text-emerald-400 shrink-0"
                    >
                      {isSelected ? (
                        <CheckSquare className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${badgeClass}`}>
                          {STATUS_LABELS[item.review_status] || item.review_status}
                        </span>
                        <span className="text-[11px] uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {item.question_type}
                        </span>
                        <span className="text-[11px] capitalize px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {item.difficulty}
                        </span>
                        {item.has_human_edits && (
                          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                            <FileEdit className="w-3 h-3" />
                            Human Edited
                          </span>
                        )}
                        {item.latest_audit_score !== null && item.latest_audit_score !== undefined && (
                          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-emerald-300">
                            Audit: {item.latest_audit_score}/100
                          </span>
                        )}
                        {item.critical_issue_count > 0 && (
                          <span className="text-[11px] px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/30">
                            {item.critical_issue_count} Critical
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-medium text-slate-100 line-clamp-2">
                        {item.question_text}
                      </p>
                      <div className="text-xs text-slate-400 flex flex-wrap items-center gap-3">
                        <span>Topic: {item.topic || 'General'}</span>
                        <span>Batch: {item.assessment_title}</span>
                        {item.active_review_seconds > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {Math.round(item.active_review_seconds / 60)}m reviewed
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <Link
                    to={`/app/reviews/${item.id}`}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-xs font-semibold text-slate-100 transition-colors"
                  >
                    Review
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
