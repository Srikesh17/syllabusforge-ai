import React, { useState, useEffect } from 'react';
import { Loader2, GitCompare, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { regenerationApi } from '../../services/regenerationApi.js';

export const RevisionComparisonModal = ({ isOpen, onClose, questionId, onRevisionSelected }) => {
  const [revisions, setRevisions] = useState([]);
  const [activeRevisionId, setActiveRevisionId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comparing, setComparing] = useState(false);
  const [comparison, setComparison] = useState(null);
  const [baseId, setBaseId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [selecting, setSelecting] = useState(false);

  useEffect(() => {
    if (!isOpen || !questionId) return;
    async function load() {
      setLoading(true);
      setComparison(null);
      try {
        const res = await regenerationApi.listRevisions(questionId);
        const list = res.revisions || [];
        setRevisions(list);
        setActiveRevisionId(res.activeRevisionId);
        if (list.length >= 2) {
          setBaseId(list[list.length - 1].id);
          setTargetId(list[0].id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [isOpen, questionId]);

  const handleCompare = async () => {
    if (!baseId || !targetId || baseId === targetId) return;
    setComparing(true);
    try {
      const res = await regenerationApi.compareRevisions(questionId, baseId, targetId);
      setComparison(res);
    } catch (err) {
      console.error(err);
    } finally {
      setComparing(false);
    }
  };

  const handleSelectActive = async (revId) => {
    setSelecting(true);
    try {
      await regenerationApi.selectActiveRevision(questionId, {
        revisionId: revId,
        expectedActiveRevisionId: activeRevisionId
      });
      setActiveRevisionId(revId);
      if (onRevisionSelected) onRevisionSelected();
    } catch (err) {
      console.error(err);
    } finally {
      setSelecting(false);
    }
  };

  const getOutcomeBadge = (outcome) => {
    if (outcome === 'passed') return 'emerald';
    if (outcome === 'needs_revision') return 'amber';
    if (outcome === 'critical_issues') return 'rose';
    return 'sky';
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Question Revision History & Comparison"
      description="Inspect immutable question revisions and compare audit outcomes across regenerations."
      maxWidth="max-w-4xl"
    >
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
        </div>
      ) : (
        <div className="space-y-6 text-xs">
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-200">Immutable Revisions ({revisions.length})</h4>
            <div className="divide-y divide-slate-800 border border-slate-800 rounded-lg bg-slate-950/60">
              {revisions.map((rev) => {
                const isActive = rev.id === activeRevisionId;
                return (
                  <div key={rev.id} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-slate-100">Revision {rev.revision_number}</span>
                        <Badge variant="default" size="xs">{rev.revision_origin.replace('_', ' ')}</Badge>
                        {isActive && <Badge variant="emerald" size="xs">Active Selection</Badge>}
                        {rev.latest_quality_outcome && (
                          <Badge variant={getOutcomeBadge(rev.latest_quality_outcome)} size="xs">
                            {rev.latest_quality_outcome.replace('_', ' ')}
                            {rev.latest_audit_score !== null ? ` (${rev.latest_audit_score})` : ''}
                          </Badge>
                        )}
                      </div>
                      <p className="text-slate-400 line-clamp-1">{rev.content_snapshot?.questionText}</p>
                      <span className="text-[10px] text-slate-500">
                        Created {new Date(rev.created_at).toLocaleString()}
                      </span>
                    </div>

                    {!isActive && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={selecting}
                        onClick={() => handleSelectActive(rev.id)}
                      >
                        Set Active
                      </Button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {revisions.length >= 2 && (
            <div className="space-y-4 pt-4 border-t border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h4 className="font-semibold text-slate-200 flex items-center gap-1.5">
                  <GitCompare className="w-4 h-4 text-emerald-400" />
                  Compare Revisions
                </h4>

                <div className="flex items-center gap-2 flex-wrap">
                  <select
                    value={baseId}
                    onChange={(e) => setBaseId(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    {revisions.map((r) => (
                      <option key={r.id} value={r.id}>Rev {r.revision_number}</option>
                    ))}
                  </select>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  <select
                    value={targetId}
                    onChange={(e) => setTargetId(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200"
                  >
                    {revisions.map((r) => (
                      <option key={r.id} value={r.id}>Rev {r.revision_number}</option>
                    ))}
                  </select>
                  <Button variant="primary" size="sm" onClick={handleCompare} isLoading={comparing}>
                    Compare
                  </Button>
                </div>
              </div>

              {comparison && (
                <div className="space-y-4">
                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <span className="text-slate-400">Changed Fields: </span>
                      <span className="font-mono text-slate-200">
                        {comparison.comparison.changedFields.length > 0
                          ? comparison.comparison.changedFields.join(', ')
                          : 'None'}
                      </span>
                    </div>
                    {comparison.comparison.scoresCompatible && (
                      <div>
                        <span className="text-slate-400">Audit Score Change: </span>
                        <span className={`font-mono font-bold ${
                          comparison.comparison.scoreDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {comparison.comparison.scoreDelta >= 0 ? '+' : ''}
                          {comparison.comparison.scoreDelta}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-slate-950/80 border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-300">
                          Revision {comparison.baseRevision.revision_number}
                        </span>
                        {comparison.baseAudit && (
                          <Badge variant={getOutcomeBadge(comparison.baseAudit.quality_outcome)} size="xs">
                            Score: {comparison.baseAudit.overall_score ?? 'N/A'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-slate-200">{comparison.baseRevision.content_snapshot?.questionText}</p>
                      <p className="text-slate-400">
                        <strong>Explanation:</strong> {comparison.baseRevision.content_snapshot?.explanation}
                      </p>
                    </div>

                    <div className="p-4 rounded-lg bg-slate-950/80 border border-emerald-500/30 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-emerald-300">
                          Revision {comparison.targetRevision.revision_number}
                        </span>
                        {comparison.targetAudit && (
                          <Badge variant={getOutcomeBadge(comparison.targetAudit.quality_outcome)} size="xs">
                            Score: {comparison.targetAudit.overall_score ?? 'N/A'}
                          </Badge>
                        )}
                      </div>
                      <p className="text-slate-200">{comparison.targetRevision.content_snapshot?.questionText}</p>
                      <p className="text-slate-400">
                        <strong>Explanation:</strong> {comparison.targetRevision.content_snapshot?.explanation}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/20">
                      <p className="font-semibold text-emerald-300 flex items-center gap-1 mb-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Resolved ({comparison.comparison.resolvedIssues.length})
                      </p>
                      {comparison.comparison.resolvedIssues.map((i, idx) => (
                        <p key={idx} className="text-[11px] text-slate-300">• {i.category.replace(/_/g, ' ')}</p>
                      ))}
                    </div>

                    <div className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20">
                      <p className="font-semibold text-amber-300 flex items-center gap-1 mb-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Remaining ({comparison.comparison.remainingIssues.length})
                      </p>
                      {comparison.comparison.remainingIssues.map((i, idx) => (
                        <p key={idx} className="text-[11px] text-slate-300">• {i.category.replace(/_/g, ' ')}</p>
                      ))}
                    </div>

                    <div className="p-3 rounded-lg bg-rose-500/5 border border-rose-500/20">
                      <p className="font-semibold text-rose-300 flex items-center gap-1 mb-1">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        New Issues ({comparison.comparison.newIssues.length})
                      </p>
                      {comparison.comparison.newIssues.map((i, idx) => (
                        <p key={idx} className="text-[11px] text-slate-300">• {i.category.replace(/_/g, ' ')}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
};
