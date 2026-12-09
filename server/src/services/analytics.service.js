import { analyticsConfig } from '../config/analytics.js';
import { ApiError } from '../utils/ApiError.js';
import { safeRate, safeRatio, computeMedian, computeMean } from '../utils/metricCalculations.js';
import { serializeCsvTable } from '../utils/csvSanitizer.js';
import * as analyticsRepository from '../repositories/analytics.repository.js';
import * as benchmarkRepository from '../repositories/benchmark.repository.js';
import * as automationRunRepository from '../repositories/automationRun.repository.js';
import { METRIC_DEFINITIONS } from './metricDefinitions.service.js';

export function resolveDateRange({ from, to, rangeDays }) {
  const now = new Date();
  const toDate = to ? new Date(to) : now;
  if (Number.isNaN(toDate.getTime())) {
    throw new ApiError(400, 'Invalid "to" date parameter.');
  }

  let fromDate;
  if (from) {
    fromDate = new Date(from);
    if (Number.isNaN(fromDate.getTime())) {
      throw new ApiError(400, 'Invalid "from" date parameter.');
    }
  } else {
    const days = Math.min(Number(rangeDays || analyticsConfig.defaultRangeDays), analyticsConfig.maxRangeDays);
    fromDate = new Date(toDate.getTime() - days * 24 * 60 * 60 * 1000);
  }

  if (fromDate > toDate) {
    throw new ApiError(400, '"from" date must be earlier than "to" date.');
  }

  const diffDays = (toDate.getTime() - fromDate.getTime()) / (24 * 60 * 60 * 1000);
  if (diffDays > analyticsConfig.maxRangeDays) {
    throw new ApiError(400, `Date range cannot exceed ${analyticsConfig.maxRangeDays} days.`);
  }

  return {
    fromDate: fromDate.toISOString(),
    toDate: toDate.toISOString()
  };
}

export async function getOverviewAnalytics(userId, queryParams = {}) {
  const range = resolveDateRange(queryParams);
  const [raw, durations, regen, funnel] = await Promise.all([
    analyticsRepository.fetchAnalyticsOverview(userId, range),
    analyticsRepository.fetchReviewSessionDurations(userId, range),
    analyticsRepository.fetchRegenerationMetrics(userId, range),
    analyticsRepository.fetchCohortFunnel(userId, range)
  ]);

  const approved = Number(raw.approved_questions || 0);
  const rejected = Number(raw.rejected_questions || 0);
  const finalDecisions = approved + rejected;
  const audited = Number(raw.audited_questions || 0);
  const auditPassed = Number(raw.audit_passed_questions || 0);
  const totalQuestions = Number(raw.total_questions || 0);
  const approvedWithEdits = Number(raw.approved_with_human_edits || 0);
  const totalExports = Number(raw.total_exports || 0);
  const completedExports = Number(raw.completed_exports || 0);

  const sessionSecs = durations.map((d) => Number(d.active_seconds || 0));

  return {
    reportingPeriod: {
      ...range,
      timezone: queryParams.timezone || 'UTC'
    },
    metricDefinitionVersion: METRIC_DEFINITIONS.version,
    counts: {
      totalBatches: Number(raw.total_batches || 0),
      totalQuestions,
      auditedQuestions: audited,
      auditPassedQuestions: auditPassed,
      auditCriticalQuestions: Number(raw.audit_critical_questions || 0),
      approvedQuestions: approved,
      rejectedQuestions: rejected,
      pendingReviewQuestions: Number(raw.pending_review_questions || 0),
      changesRequestedQuestions: Number(raw.changes_requested_questions || 0),
      publishedAssessments: Number(raw.published_assessments || 0),
      completedExports,
      questionsRegenerated: Number(regen.questions_regenerated || 0)
    },
    rates: {
      humanApprovalRate: safeRate(approved, finalDecisions),
      humanApprovalDenominator: finalDecisions,
      rejectionRate: safeRate(rejected, finalDecisions),
      humanEditRate: safeRate(approvedWithEdits, approved),
      humanEditDenominator: approved,
      aiAuditPassRate: safeRate(auditPassed, audited),
      aiAuditPassDenominator: audited,
      regenerationRate: safeRate(regen.questions_regenerated || 0, totalQuestions),
      exportSuccessRate: safeRate(completedExports, totalExports)
    },
    reviewDuration: {
      medianActiveSeconds: computeMedian(sessionSecs),
      meanActiveSeconds: computeMean(sessionSecs),
      sessionCount: sessionSecs.length
    },
    funnel
  };
}

export async function getGenerationAnalytics(userId, queryParams = {}) {
  const range = resolveDateRange(queryParams);
  const trends = await analyticsRepository.fetchDailyGenerationTrend(userId, range);
  return { reportingPeriod: range, trends };
}

export async function getAuditAnalytics(userId, queryParams = {}) {
  const range = resolveDateRange(queryParams);
  const [issues, regen] = await Promise.all([
    analyticsRepository.fetchAuditIssueBreakdown(userId, range),
    analyticsRepository.fetchRegenerationMetrics(userId, range)
  ]);
  return { reportingPeriod: range, issues, regeneration: regen };
}

export async function getReviewAnalytics(userId, queryParams = {}) {
  const range = resolveDateRange(queryParams);
  const [overview, durations] = await Promise.all([
    analyticsRepository.fetchAnalyticsOverview(userId, range),
    analyticsRepository.fetchReviewSessionDurations(userId, range)
  ]);
  const secs = durations.map((d) => Number(d.active_seconds || 0));
  return {
    reportingPeriod: range,
    summary: overview,
    durationStats: {
      medianSeconds: computeMedian(secs),
      meanSeconds: computeMean(secs),
      totalSeconds: secs.reduce((a, b) => a + b, 0),
      sessionCount: secs.length
    }
  };
}

export async function getFunnelAnalytics(userId, queryParams = {}) {
  const range = resolveDateRange(queryParams);
  const funnel = await analyticsRepository.fetchCohortFunnel(userId, range);
  return { reportingPeriod: range, funnel };
}

export async function getCoverageAnalytics(userId, queryParams = {}) {
  const range = resolveDateRange(queryParams);
  const rows = await analyticsRepository.fetchCoverageBreakdown(userId, range);
  return { reportingPeriod: range, breakdown: rows };
}

export async function getUsageAnalytics(userId, queryParams = {}) {
  const range = resolveDateRange(queryParams);
  const [usageRows, overview] = await Promise.all([
    analyticsRepository.fetchUsageBreakdown(userId, range),
    analyticsRepository.fetchAnalyticsOverview(userId, range)
  ]);
  const totalTokens = usageRows.reduce((s, r) => s + Number(r.total_tokens || 0), 0);
  const approved = Number(overview.approved_questions || 0);
  return {
    reportingPeriod: range,
    byOperation: usageRows,
    totals: {
      totalTokens,
      tokensPerApprovedQuestion: safeRatio(totalTokens, approved)
    }
  };
}

export async function getProductivityAnalytics(userId, queryParams = {}) {
  const range = resolveDateRange(queryParams);
  const [durations, overview, benchmarks] = await Promise.all([
    analyticsRepository.fetchReviewSessionDurations(userId, range),
    analyticsRepository.fetchAnalyticsOverview(userId, range),
    benchmarkRepository.listBenchmarks(userId)
  ]);
  const totalReviewSec = durations.reduce((s, d) => s + Number(d.active_seconds || 0), 0);
  const approved = Number(overview.approved_questions || 0);
  const activeHours = totalReviewSec > 0 ? totalReviewSec / 3600 : 0;

  return {
    reportingPeriod: range,
    approvedQuestions: approved,
    totalActiveReviewSeconds: totalReviewSec,
    approvedQuestionsPerActiveHour: activeHours > 0 ? Number((approved / activeHours).toFixed(2)) : null,
    completedBenchmarks: benchmarks.filter((b) => b.status === 'completed').length
  };
}

export async function getAutomationAnalytics(userId, queryParams = {}) {
  const range = resolveDateRange(queryParams);
  const { runs } = await automationRunRepository.listRuns(userId, { limit: 100 });
  const total = runs.length;
  const completed = runs.filter((r) => r.status === 'completed' || r.status === 'awaiting_human_review').length;
  const failed = runs.filter((r) => r.status === 'failed').length;
  return {
    reportingPeriod: range,
    totalRuns: total,
    completedRuns: completed,
    failedRuns: failed,
    completionRate: safeRate(completed, total)
  };
}

export async function exportAnalytics(userId, queryParams = {}) {
  const overview = await getOverviewAnalytics(userId, queryParams);
  if (queryParams.format === 'csv') {
    const headers = ['metric', 'value', 'denominator', 'period_from', 'period_to'];
    const rows = [
      ['total_batches', overview.counts.totalBatches, '', overview.reportingPeriod.fromDate, overview.reportingPeriod.toDate],
      ['total_questions', overview.counts.totalQuestions, '', overview.reportingPeriod.fromDate, overview.reportingPeriod.toDate],
      ['approved_questions', overview.counts.approvedQuestions, '', overview.reportingPeriod.fromDate, overview.reportingPeriod.toDate],
      ['rejected_questions', overview.counts.rejectedQuestions, '', overview.reportingPeriod.fromDate, overview.reportingPeriod.toDate],
      ['human_approval_rate_pct', overview.rates.humanApprovalRate ?? '', overview.rates.humanApprovalDenominator, overview.reportingPeriod.fromDate, overview.reportingPeriod.toDate],
      ['human_edit_rate_pct', overview.rates.humanEditRate ?? '', overview.rates.humanEditDenominator, overview.reportingPeriod.fromDate, overview.reportingPeriod.toDate],
      ['ai_audit_pass_rate_pct', overview.rates.aiAuditPassRate ?? '', overview.rates.aiAuditPassDenominator, overview.reportingPeriod.fromDate, overview.reportingPeriod.toDate]
    ];
    return {
      contentType: 'text/csv; charset=utf-8',
      filename: 'syllabusforge-analytics.csv',
      buffer: Buffer.from(serializeCsvTable(headers, rows), 'utf8')
    };
  }

  return {
    contentType: 'application/json; charset=utf-8',
    filename: 'syllabusforge-analytics.json',
    buffer: Buffer.from(JSON.stringify({ definitions: METRIC_DEFINITIONS, overview }, null, 2), 'utf8')
  };
}
