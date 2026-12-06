import { env } from './env.js';

export const reviewPolicyConfig = {
  humanReviewEnabled: env.HUMAN_REVIEW_ENABLED,
  requireCompletedAudit: env.APPROVAL_REQUIRE_COMPLETED_AUDIT,
  allowNonCriticalOverride: env.APPROVAL_ALLOW_NONCRITICAL_OVERRIDE,
  autoAuditHumanRevisions: env.AUTO_AUDIT_HUMAN_REVISIONS,
  maxBulkItems: env.REVIEW_MAX_BULK_ITEMS,
  heartbeatSeconds: env.REVIEW_HEARTBEAT_SECONDS,
  idleTimeoutSeconds: env.REVIEW_IDLE_TIMEOUT_SECONDS,
  assessmentMaxQuestions: env.ASSESSMENT_MAX_QUESTIONS,
  reviewStatuses: ['pending_review', 'in_review', 'approved', 'rejected', 'changes_requested'],
  decisionActions: ['start_review', 'approve', 'reject', 'request_changes', 'reopen', 'human_edit'],
  issueDispositions: ['open', 'fixed_by_human', 'dismissed_with_reason', 'acknowledged']
};
