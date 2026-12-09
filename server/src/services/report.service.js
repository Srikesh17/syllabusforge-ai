import { ApiError } from '../utils/ApiError.js';
import { serializeCsvTable } from '../utils/csvSanitizer.js';
import * as analyticsService from './analytics.service.js';
import * as reportRepository from '../repositories/report.repository.js';
import { notifyUser } from './notification.service.js';

export function buildDeterministicRecommendations(overview) {
  const recs = [];
  if (overview.counts.pendingReviewQuestions > 0) {
    recs.push(
      `Review ${overview.counts.pendingReviewQuestions} question(s) currently awaiting human review.`
    );
  }
  if (overview.counts.auditCriticalQuestions > 0) {
    recs.push(
      `Inspect ${overview.counts.auditCriticalQuestions} question(s) flagged with critical AI audit issues.`
    );
  }
  if (overview.rates.rejectionRate !== null && overview.rates.rejectionRate > 25) {
    recs.push('Review rejection reasons for recurring topic or source-grounding issues.');
  }
  if (recs.length === 0) {
    recs.push('Continue reviewing pending questions and publishing verified assessments.');
  }
  return recs;
}

export async function generateWeeklyReport(userId, { periodStart, periodEnd, timezone = 'UTC' } = {}) {
  const end = periodEnd ? new Date(periodEnd) : new Date();
  const start = periodStart
    ? new Date(periodStart)
    : new Date(end.getTime() - 7 * 24 * 60 * 60 * 1000);

  const startStr = start.toISOString().slice(0, 10);
  const endStr = end.toISOString().slice(0, 10);

  const overview = await analyticsService.getOverviewAnalytics(userId, {
    from: start.toISOString(),
    to: end.toISOString(),
    timezone
  });

  const usage = await analyticsService.getUsageAnalytics(userId, {
    from: start.toISOString(),
    to: end.toISOString(),
    timezone
  });

  const snapshot = {
    overview,
    usageTotals: usage.totals,
    recommendations: buildDeterministicRecommendations(overview)
  };

  const report = await reportRepository.upsertWeeklyReport({
    userId,
    periodStart: startStr,
    periodEnd: endStr,
    timezone,
    metricsSnapshot: snapshot
  });

  await notifyUser({
    userId,
    notificationType: 'weekly_report_available',
    title: 'Weekly Educator Productivity Report Ready',
    message: `Your report for ${startStr} to ${endStr} is now available.`,
    relatedEntityId: report.id
  });

  return report;
}

export async function listWeeklyReports(userId) {
  return reportRepository.listWeeklyReports(userId);
}

export async function getWeeklyReport(userId, reportId) {
  const report = await reportRepository.findWeeklyReportById(reportId, userId);
  if (!report) {
    throw new ApiError(404, 'Weekly report not found or access denied.');
  }
  return report;
}

export async function exportWeeklyReport(userId, reportId, format = 'json') {
  const report = await getWeeklyReport(userId, reportId);
  const counts = report.metrics_snapshot?.overview?.counts || {};

  if (format === 'csv') {
    const headers = ['period_start', 'period_end', 'metric', 'value'];
    const rows = Object.entries(counts).map(([k, v]) => [
      report.period_start,
      report.period_end,
      k,
      v
    ]);
    return {
      contentType: 'text/csv; charset=utf-8',
      filename: `weekly-report-${report.period_start}.csv`,
      buffer: Buffer.from(serializeCsvTable(headers, rows), 'utf8')
    };
  }

  return {
    contentType: 'application/json; charset=utf-8',
    filename: `weekly-report-${report.period_start}.json`,
    buffer: Buffer.from(JSON.stringify(report, null, 2), 'utf8')
  };
}
