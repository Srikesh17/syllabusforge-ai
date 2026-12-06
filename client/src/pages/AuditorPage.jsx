import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Search,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Loader2,
  RotateCcw,
  Sparkles,
  GitCompare,
  BookOpen,
  Info
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { RevisionComparisonModal } from '../components/questions/RevisionComparisonModal';
import { auditApi } from '../services/auditApi.js';
import { regenerationApi } from '../services/regenerationApi.js';

const DIMENSION_LABELS = [
  { key: 'factualCorrectness', label: 'Factual Correctness', weight: 25 },
  { key: 'answerConsistency', label: 'Answer Consistency', weight: 20 },
  { key: 'sourceGrounding', label: 'Source Grounding', weight: 20 },
  { key: 'clarity', label: 'Clarity & Ambiguity', weight: 10 },
  { key: 'questionTypeQuality', label: 'Distractor / Debugging Quality', weight: 10 },
  { key: 'bloomAlignment', label: "Bloom's Alignment", weight: 5 },
  { key: 'difficultyAlignment', label: 'Difficulty Alignment', weight: 5 },
  { key: 'explanationQuality', label: 'Explanation Quality', weight: 5 }
];

export const AuditorPage = () => {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({});
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [qualityOutcome, setQualityOutcome] = useState('all');
  const [questionType, setQuestionType] = useState('all');
  const [severity, setSeverity] = useState('all');
  const [difficulty, setDifficulty] = useState('all');

  const [selectedReportData, setSelectedReportData] = useState(null);
  const [reportLoading, setReportLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [regenerating, setRegenerating] = useState(false);
  const [actionError, setActionError] = useState(null);
  const [revisionModalQuestionId, setRevisionModalQuestionId] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const loadWorkspace = useCallback(
    async (pageToLoad = 1) => {
      setLoading(true);
      try {
        const res = await auditApi.listWorkspace({
          search: debouncedSearch,
          qualityOutcome,
          questionType,
          severity,
          difficulty,
          page: pageToLoad,
          limit: 12
        });
        setItems(res.items || []);
        setStats(res.stats || {});
        setPagination(res.pagination || { page: 1, limit: 12, total: 0, totalPages: 0 });

        const firstWithReport = (res.items || []).find((i) => i.audit_report_id);
        if (firstWithReport && !selectedReportData) {
          loadReport(firstWithReport.audit_report_id);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [debouncedSearch, qualityOutcome, questionType, severity, difficulty]
  );

  useEffect(() => {
    loadWorkspace(1);
  }, [loadWorkspace]);

  const loadReport = async (auditId) => {
    if (!auditId) return;
    setReportLoading(true);
    setActionError(null);
    try {
      const res = await auditApi.getReport(auditId);
      setSelectedReportData(res);
    } catch (err) {
      setActionError(err.message || 'Failed to load audit report.');
    } finally {
      setReportLoading(false);
    }
  };

  const handleAuditQuestion = async (item) => {
    setActionLoadingId(item.question_id);
    setActionError(null);
    try {
      const res = await auditApi.auditQuestion(item.question_id, {
        revisionId: item.revision_id,
        requestId: crypto.randomUUID()
      });
      await loadWorkspace(pagination.page);
      if (res?.report?.id) {
        await loadReport(res.report.id);
      }
    } catch (err) {
      setActionError(err.message || 'Audit failed.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRetryJob = async (item) => {
    if (!item.latest_job_id) return;
    setActionLoadingId(item.question_id);
    setActionError(null);
    try {
      const res = await auditApi.retryJob(item.latest_job_id);
      await loadWorkspace(pagination.page);
      if (res?.report?.id) {
        await loadReport(res.report.id);
      }
    } catch (err) {
      setActionError(err.message || 'Retry failed.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRegenerate = async () => {
    if (!selectedReportData?.report) return;
    const { report } = selectedReportData;
    setRegenerating(true);
    setActionError(null);
    try {
      const res = await regenerationApi.regenerate(report.question_id, {
        revisionId: report.question_revision_id,
        auditReportId: report.id,
        requestId: crypto.randomUUID()
      });
      if (res.error) {
        setActionError(res.error);
      } else {
        setRevisionModalQuestionId(report.question_id);
        await loadWorkspace(pagination.page);
        if (res.audit?.report?.id) {
          await loadReport(res.audit.report.id);
        }
      }
    } catch (err) {
      setActionError(err.message || 'Regeneration failed.');
    } finally {
      setRegenerating(false);
    }
  };

  const getOutcomeBadge = (outcome, jobStatus) => {
    if (!outcome) {
      if (jobStatus === 'failed') return { variant: 'rose', label: 'Audit Failed' };
      return { variant: 'default', label: 'Not Audited' };
    }
    switch (outcome) {
      case 'passed':
        return { variant: 'emerald', label: 'Passed' };
      case 'needs_revision':
        return { variant: 'amber', label: 'Needs Revision' };
      case 'critical_issues':
        return { variant: 'rose', label: 'Critical Issues' };
      case 'inconclusive':
        return { variant: 'sky', label: 'Inconclusive' };
      default:
        return { variant: 'default', label: outcome };
    }
  };

  const getSeverityBadge = (sev) => {
    if (sev === 'critical') return 'rose';
    if (sev === 'major') return 'amber';
    return 'sky';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            AI Quality Auditor
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Independent Critic evaluation, source-grounding diagnostics, and feedback-driven regeneration.
          </p>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 flex items-start gap-3">
        <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
        <span>
          AI quality assessments are advisory. Educator review is recommended before use.
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="p-4">
          <p className="text-[11px] text-slate-400">Questions Audited</p>
          <p className="text-xl font-black text-slate-100 font-mono mt-1">{stats.audited_questions || 0}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] text-slate-400">Awaiting Audit</p>
          <p className="text-xl font-black text-slate-300 font-mono mt-1">{stats.awaiting_audit || 0}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] text-slate-400">Passed Checks</p>
          <p className="text-xl font-black text-emerald-400 font-mono mt-1">{stats.passed_count || 0}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] text-slate-400">Needs Revision</p>
          <p className="text-xl font-black text-amber-400 font-mono mt-1">{stats.needs_revision_count || 0}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] text-slate-400">Critical Issues</p>
          <p className="text-xl font-black text-rose-400 font-mono mt-1">{stats.critical_issues_count || 0}</p>
        </Card>
        <Card className="p-4">
          <p className="text-[11px] text-slate-400">Avg Audit Score</p>
          <p className="text-xl font-black text-teal-400 font-mono mt-1">
            {stats.average_score !== null && stats.average_score !== undefined ? stats.average_score : 'N/A'}
          </p>
        </Card>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4">
            <Input
              placeholder="Search questions or assessments..."
              leftIcon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <Select value={qualityOutcome} onChange={(e) => setQualityOutcome(e.target.value)}>
              <option value="all">All Outcomes</option>
              <option value="passed">Passed</option>
              <option value="needs_revision">Needs Revision</option>
              <option value="critical_issues">Critical Issues</option>
              <option value="inconclusive">Inconclusive</option>
              <option value="not_audited">Not Audited</option>
              <option value="failed">Audit Failed</option>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={severity} onChange={(e) => setSeverity(e.target.value)}>
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="major">Major</option>
              <option value="minor">Minor</option>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={questionType} onChange={(e) => setQuestionType(e.target.value)}>
              <option value="all">All Types</option>
              <option value="mcq">MCQ</option>
              <option value="debugging">Debugging</option>
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </Select>
          </div>
        </div>
      </Card>

      {actionError && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {actionError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-7 h-7 text-emerald-400 animate-spin" />
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="No questions match the selected filters"
              description="Generate questions in Content Studio or adjust your audit filters."
            />
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const badge = getOutcomeBadge(item.quality_outcome, item.latest_job_status);
                const isSelected = selectedReportData?.report?.id === item.audit_report_id && item.audit_report_id;
                return (
                  <Card
                    key={item.question_id}
                    className={`p-4 space-y-3 transition-colors ${
                      isSelected ? 'border-emerald-500/40 bg-emerald-500/5' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant={badge.variant} size="xs">{badge.label}</Badge>
                        <Badge variant={item.question_type === 'debugging' ? 'purple' : 'sky'} size="xs">
                          {item.question_type}
                        </Badge>
                        <Badge variant="default" size="xs">Rev {item.revision_number || 1}</Badge>
                        {item.overall_score !== null && item.overall_score !== undefined && (
                          <span className="font-mono text-xs font-bold text-slate-200">
                            {item.overall_score}/100
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 text-[11px]">
                        {item.critical_issue_count > 0 && (
                          <span className="text-rose-400 font-semibold">
                            {item.critical_issue_count} Critical
                          </span>
                        )}
                        {item.major_issue_count > 0 && (
                          <span className="text-amber-400 font-semibold">
                            {item.major_issue_count} Major
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-200 line-clamp-2 font-medium">
                      {item.question_text}
                    </p>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                      <span className="text-[11px] text-slate-400 truncate max-w-[180px]">
                        {item.assessment_title}
                      </span>

                      <div className="flex items-center gap-2">
                        <Link
                          to={`/app/reviews/${item.question_id}`}
                          className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 px-2 py-1 rounded hover:bg-slate-800"
                        >
                          Open Review
                        </Link>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setRevisionModalQuestionId(item.question_id)}
                          leftIcon={GitCompare}
                        >
                          Revisions
                        </Button>

                        {item.latest_job_status === 'failed' && !item.audit_report_id ? (
                          <Button
                            variant="outline"
                            size="sm"
                            isLoading={actionLoadingId === item.question_id}
                            onClick={() => handleRetryJob(item)}
                            leftIcon={RotateCcw}
                          >
                            Retry Audit
                          </Button>
                        ) : !item.audit_report_id ? (
                          <Button
                            variant="primary"
                            size="sm"
                            isLoading={actionLoadingId === item.question_id}
                            onClick={() => handleAuditQuestion(item)}
                            leftIcon={ShieldCheck}
                          >
                            Audit Question
                          </Button>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => loadReport(item.audit_report_id)}
                          >
                            View Report
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}

              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between pt-2 text-xs text-slate-400">
                  <span>Page {pagination.page} of {pagination.totalPages}</span>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pagination.page <= 1}
                      onClick={() => loadWorkspace(pagination.page - 1)}
                    >
                      Previous
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={pagination.page >= pagination.totalPages}
                      onClick={() => loadWorkspace(pagination.page + 1)}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 space-y-4">
          {reportLoading ? (
            <Card className="p-12 flex items-center justify-center">
              <Loader2 className="w-7 h-7 text-emerald-400 animate-spin" />
            </Card>
          ) : !selectedReportData ? (
            <Card className="p-12 text-center text-xs text-slate-400">
              Select an audited question from the list to inspect its rubric scores, Critic findings, and regeneration options.
            </Card>
          ) : (
            <div className="space-y-4">
              <Card className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge
                        variant={getOutcomeBadge(selectedReportData.report.quality_outcome).variant}
                        size="sm"
                      >
                        {getOutcomeBadge(selectedReportData.report.quality_outcome).label}
                      </Badge>
                      <span className="text-xs font-mono text-slate-400">
                        Rev {selectedReportData.report.revision_number}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1.5">
                      {selectedReportData.report.summary}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-2xl font-black font-mono text-slate-100">
                      {selectedReportData.report.overall_score !== null
                        ? `${selectedReportData.report.overall_score}/100`
                        : 'Inconclusive'}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {DIMENSION_LABELS.map((dim) => {
                    const score = selectedReportData.report.dimension_scores?.[dim.key];
                    const isKnown = score !== null && score !== undefined;
                    return (
                      <div key={dim.key} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-300">
                            {dim.label} <span className="text-slate-500">({dim.weight}%)</span>
                          </span>
                          <span className="font-mono font-semibold text-slate-200">
                            {isKnown ? `${score}%` : 'Not assessed'}
                          </span>
                        </div>
                        <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                          {isKnown && (
                            <div
                              className={`h-full rounded-full ${
                                score >= 85 ? 'bg-emerald-500' : score >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                              }`}
                              style={{ width: `${score}%` }}
                            />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {selectedReportData.report.uncertainties?.length > 0 && (
                  <div className="p-3 rounded-lg bg-sky-500/10 border border-sky-500/20 text-xs text-sky-200 space-y-1">
                    <p className="font-semibold flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5" /> Evaluation Uncertainties
                    </p>
                    {selectedReportData.report.uncertainties.map((u, idx) => (
                      <p key={idx} className="text-[11px]">• {u}</p>
                    ))}
                  </div>
                )}

                <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-mono text-slate-500">
                    {selectedReportData.report.rubric_version} • {selectedReportData.report.critic_model}
                  </span>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setRevisionModalQuestionId(selectedReportData.report.question_id)}
                      leftIcon={GitCompare}
                    >
                      Revisions
                    </Button>

                    {selectedReportData.report.quality_outcome !== 'passed' && (
                      <Button
                        variant="primary"
                        size="sm"
                        isLoading={regenerating}
                        onClick={handleRegenerate}
                        leftIcon={Sparkles}
                      >
                        Regenerate Question
                      </Button>
                    )}
                  </div>
                </div>
              </Card>

              <Card className="p-5 space-y-3">
                <CardHeader className="pb-2 mb-1">
                  <CardTitle>
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                    Identified Issues ({selectedReportData.issues.length})
                  </CardTitle>
                </CardHeader>

                {selectedReportData.issues.length === 0 ? (
                  <div className="text-center py-4 text-xs text-slate-400">
                    <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto mb-1.5" />
                    No issues reported by the Critic.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedReportData.issues.map((issue) => (
                      <div
                        key={issue.id}
                        className="p-3.5 rounded-lg bg-slate-950 border border-slate-800 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-200">
                            {issue.category.replace(/_/g, ' ')}
                            {issue.affected_field && (
                              <span className="text-slate-400 font-mono ml-1.5">({issue.affected_field})</span>
                            )}
                          </span>
                          <Badge variant={getSeverityBadge(issue.severity)} size="xs">
                            {issue.severity}
                          </Badge>
                        </div>
                        <p className="text-slate-300">{issue.description}</p>
                        {issue.suggested_fix && (
                          <div className="p-2 rounded bg-slate-900 border border-slate-800 text-amber-300 text-[11px]">
                            <strong>Suggested Fix: </strong>{issue.suggested_fix}
                          </div>
                        )}
                        {issue.source_evidence?.length > 0 && (
                          <div className="text-[11px] text-teal-400 flex items-start gap-1.5 pt-1">
                            <BookOpen className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                            <span>
                              [{issue.source_evidence[0].sectionId}] "{issue.source_evidence[0].quote}"
                            </span>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>

      <RevisionComparisonModal
        isOpen={!!revisionModalQuestionId}
        onClose={() => setRevisionModalQuestionId(null)}
        questionId={revisionModalQuestionId}
        onRevisionSelected={() => loadWorkspace(pagination.page)}
      />
    </div>
  );
};
