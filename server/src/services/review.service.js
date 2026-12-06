import crypto from 'node:crypto';
import { ApiError } from '../utils/ApiError.js';
import { reviewPolicyConfig } from '../config/reviewPolicy.js';
import { computeSnapshotHash, isMaterialContentChange } from '../utils/revisionDiff.js';
import * as reviewRepository from '../repositories/review.repository.js';
import * as reviewDraftRepository from '../repositories/reviewDraft.repository.js';
import * as questionRepository from '../repositories/question.repository.js';
import * as revisionRepository from '../repositories/questionRevision.repository.js';
import * as auditRepository from '../repositories/audit.repository.js';
import * as auditIssueRepository from '../repositories/auditIssue.repository.js';
import * as generationRepository from '../repositories/generation.repository.js';
import * as auditService from './audit.service.js';
import { evaluateApprovalEligibility } from './approvalPolicy.service.js';
import { logActivity } from './activity.service.js';

export async function getReviewQueue(userId, filters) {
  const [queue, summary] = await Promise.all([
    reviewRepository.listReviewQueue(userId, filters),
    reviewRepository.getReviewSummaryCounts(userId)
  ]);

  return {
    items: queue.items,
    pagination: queue.pagination,
    summary
  };
}

export async function getReviewDetail(userId, questionId) {
  const question = await questionRepository.findQuestionById(questionId, userId);
  if (!question) {
    throw new ApiError(404, 'Question not found or access denied.');
  }

  await reviewRepository.ensureReviewState(null, questionId, userId);

  const [
    reviewState,
    revisions,
    decisions,
    draft,
    batch
  ] = await Promise.all([
    reviewRepository.findReviewState(questionId, userId),
    revisionRepository.listRevisionsByQuestionId(questionId, userId),
    reviewRepository.listReviewDecisions(questionId, userId),
    reviewDraftRepository.findDraft(questionId, userId),
    generationRepository.findBatchById(question.batch_id, userId)
  ]);

  const activeRevision = revisions.find((r) => r.id === question.active_revision_id) || revisions[0] || null;

  let latestAuditReport = null;
  let auditIssues = [];
  let issueDispositions = [];

  if (activeRevision) {
    const auditList = await auditRepository.listAuditsByQuestionId(questionId, userId, {
      revisionId: activeRevision.id,
      page: 1,
      limit: 1
    });
    latestAuditReport = auditList.reports?.[0] || auditList.audits?.[0] || (Array.isArray(auditList) ? auditList[0] : null) || null;
    if (latestAuditReport) {
      auditIssues = await auditIssueRepository.listIssuesByReportId(latestAuditReport.id);
      issueDispositions = await reviewRepository.listIssueDispositionsForRevision(
        questionId,
        activeRevision.id,
        userId
      );
    }
  }

  const approvalEligibility = evaluateApprovalEligibility({
    activeRevision,
    latestAuditReport,
    auditIssues,
    issueDispositions,
    overrideNonCritical: false
  });

  const dispMap = new Map(issueDispositions.map((d) => [d.audit_issue_id, d]));
  const enrichedIssues = auditIssues.map((issue) => ({
    ...issue,
    disposition: dispMap.get(issue.id)?.disposition || 'open',
    disposition_reason: dispMap.get(issue.id)?.reason || ''
  }));

  return {
    question,
    reviewState,
    activeRevision,
    revisions,
    decisions,
    draft,
    sourceSnapshot: batch?.sourceSnapshot || null,
    latestAuditReport,
    auditIssues: enrichedIssues,
    approvalEligibility
  };
}

export async function startReview(userId, questionId) {
  const state = await reviewRepository.findReviewState(questionId, userId);
  if (!state) {
    throw new ApiError(404, 'Question not found or access denied.');
  }

  const previousStatus = state.review_status || 'pending_review';
  if (previousStatus === 'in_review') {
    return state;
  }

  const updated = await reviewRepository.applyReviewTransitionTransaction(async (client) => {
    const nextState = await reviewRepository.upsertReviewState(client, {
      questionId,
      userId,
      reviewStatus: 'in_review',
      approvedRevisionId: state.approved_revision_id || null,
      reviewedBy: userId,
      reviewedAt: state.reviewed_at || null,
      reviewNotes: state.review_notes || null,
      rejectionReason: state.rejection_reason || null
    });

    await reviewRepository.insertReviewDecision(client, {
      questionId,
      revisionId: state.active_revision_id,
      userId,
      previousStatus,
      newStatus: 'in_review',
      decisionAction: 'start_review'
    });

    return nextState;
  });

  return updated;
}

export async function commitHumanRevision(userId, questionId, { snapshot, editReason, baseRevisionId }) {
  const question = await questionRepository.findQuestionById(questionId, userId);
  if (!question) {
    throw new ApiError(404, 'Question not found or access denied.');
  }

  if (baseRevisionId && question.active_revision_id && baseRevisionId !== question.active_revision_id) {
    throw new ApiError(
      409,
      'This question has a newer active revision. Refresh before committing your edit.',
      'REVISION_CONFLICT'
    );
  }

  const currentRev = question.active_revision_id
    ? await revisionRepository.findRevisionById(question.active_revision_id, userId)
    : null;

  const prevSnapshot = currentRev?.content_snapshot || null;
  const materialChange = isMaterialContentChange(prevSnapshot, snapshot);

  const stateBefore = await reviewRepository.findReviewState(questionId, userId);
  const previousStatus = stateBefore?.review_status || 'pending_review';

  const result = await reviewRepository.applyReviewTransitionTransaction(async (client) => {
    const nextRevNum = await revisionRepository.getNextRevisionNumber(client, questionId);
    const contentHash = computeSnapshotHash(snapshot);

    const newRevision = await revisionRepository.createRevision(client, {
      questionId,
      revisionNumber: nextRevNum,
      parentRevisionId: question.active_revision_id || null,
      revisionOrigin: 'human_edit',
      contentSnapshot: snapshot,
      createdBy: userId,
      editReason
    });

    await client.query(
      `UPDATE questions
       SET question_type = $2,
           question_text = $3,
           difficulty = $4,
           bloom_level = $5,
           topic = $6,
           tags = $7,
           question_data = $8,
           explanation = $9,
           source_evidence = $10,
           active_revision_id = $11,
           updated_at = NOW()
       WHERE id = $1;`,
      [
        questionId,
        snapshot.questionType,
        snapshot.questionText,
        snapshot.difficulty,
        snapshot.bloomLevel,
        snapshot.topic,
        snapshot.tags,
        JSON.stringify(snapshot.questionData),
        snapshot.explanation,
        JSON.stringify(snapshot.sourceEvidence),
        newRevision.id
      ]
    );

    const nextStatus = materialChange && previousStatus === 'approved'
      ? 'in_review'
      : previousStatus === 'pending_review'
        ? 'in_review'
        : previousStatus;

    const nextState = await reviewRepository.upsertReviewState(client, {
      questionId,
      userId,
      reviewStatus: nextStatus,
      approvedRevisionId: materialChange ? null : stateBefore?.approved_revision_id || null,
      reviewedBy: userId,
      reviewedAt: materialChange ? null : stateBefore?.reviewed_at || null,
      reviewNotes: stateBefore?.review_notes || null,
      rejectionReason: null,
      hasHumanEdits: true
    });

    await reviewRepository.insertReviewDecision(client, {
      questionId,
      revisionId: newRevision.id,
      userId,
      previousStatus,
      newStatus: nextStatus,
      decisionAction: 'human_edit',
      reason: editReason,
      notes: `Committed human revision #${nextRevNum} (${contentHash.slice(0, 8)})`
    });

    await reviewDraftRepository.deleteDraft(client, questionId, userId);

    return { newRevision, reviewState: nextState };
  });

  let autoAuditResult = null;
  if (materialChange && reviewPolicyConfig.autoAuditHumanRevisions) {
    try {
      const fullRev = await revisionRepository.findRevisionById(result.newRevision.id, userId);
      autoAuditResult = await auditService.executeAuditForRevision(
        userId,
        fullRev,
        crypto.randomUUID(),
        'human_revision'
      );
    } catch {
      autoAuditResult = { skipped: true };
    }
  }

  await logActivity(userId, 'question_human_edited', 'question', questionId, {
    revisionId: result.newRevision.id,
    revisionNumber: result.newRevision.revision_number,
    materialChange
  });

  return {
    revision: result.newRevision,
    reviewState: result.reviewState,
    materialChange,
    autoAudit: autoAuditResult
  };
}

export async function approveQuestion(userId, questionId, { notes = '', overrideNonCritical = false }) {
  const detail = await getReviewDetail(userId, questionId);
  const eligibility = evaluateApprovalEligibility({
    activeRevision: detail.activeRevision,
    latestAuditReport: detail.latestAuditReport,
    auditIssues: detail.auditIssues,
    issueDispositions: detail.auditIssues.map((i) => ({
      audit_issue_id: i.id,
      disposition: i.disposition
    })),
    overrideNonCritical
  });

  if (!eligibility.eligible) {
    throw new ApiError(
      422,
      eligibility.blockingReasons.join(' '),
      'APPROVAL_POLICY_BLOCKED',
      { blockingReasons: eligibility.blockingReasons, requiresOverride: eligibility.requiresOverride }
    );
  }

  const previousStatus = detail.reviewState?.review_status || 'pending_review';
  const activeRevisionId = detail.activeRevision.id;

  const result = await reviewRepository.applyReviewTransitionTransaction(async (client) => {
    const nextState = await reviewRepository.upsertReviewState(client, {
      questionId,
      userId,
      reviewStatus: 'approved',
      approvedRevisionId: activeRevisionId,
      reviewedBy: userId,
      reviewedAt: new Date().toISOString(),
      reviewNotes: notes || detail.reviewState?.review_notes || null,
      rejectionReason: null
    });

    const decision = await reviewRepository.insertReviewDecision(client, {
      questionId,
      revisionId: activeRevisionId,
      userId,
      previousStatus,
      newStatus: 'approved',
      decisionAction: 'approve',
      notes,
      overrideNonCritical
    });

    return { reviewState: nextState, decision };
  });

  await logActivity(userId, 'question_approved', 'question', questionId, {
    revisionId: activeRevisionId,
    overrideNonCritical
  });

  return { ...result, warnings: eligibility.warnings };
}

export async function rejectQuestion(userId, questionId, { reason, notes = '' }) {
  const state = await reviewRepository.findReviewState(questionId, userId);
  if (!state) {
    throw new ApiError(404, 'Question not found or access denied.');
  }

  const previousStatus = state.review_status || 'pending_review';

  const result = await reviewRepository.applyReviewTransitionTransaction(async (client) => {
    const nextState = await reviewRepository.upsertReviewState(client, {
      questionId,
      userId,
      reviewStatus: 'rejected',
      approvedRevisionId: null,
      reviewedBy: userId,
      reviewedAt: new Date().toISOString(),
      reviewNotes: notes || state.review_notes || null,
      rejectionReason: reason
    });

    const decision = await reviewRepository.insertReviewDecision(client, {
      questionId,
      revisionId: state.active_revision_id,
      userId,
      previousStatus,
      newStatus: 'rejected',
      decisionAction: 'reject',
      reason,
      notes
    });

    return { reviewState: nextState, decision };
  });

  await logActivity(userId, 'question_rejected', 'question', questionId, { reason });
  return result;
}

export async function requestChanges(userId, questionId, { reason, notes = '' }) {
  const state = await reviewRepository.findReviewState(questionId, userId);
  if (!state) {
    throw new ApiError(404, 'Question not found or access denied.');
  }

  const previousStatus = state.review_status || 'pending_review';

  const result = await reviewRepository.applyReviewTransitionTransaction(async (client) => {
    const nextState = await reviewRepository.upsertReviewState(client, {
      questionId,
      userId,
      reviewStatus: 'changes_requested',
      approvedRevisionId: null,
      reviewedBy: userId,
      reviewedAt: new Date().toISOString(),
      reviewNotes: notes || state.review_notes || null,
      rejectionReason: reason
    });

    const decision = await reviewRepository.insertReviewDecision(client, {
      questionId,
      revisionId: state.active_revision_id,
      userId,
      previousStatus,
      newStatus: 'changes_requested',
      decisionAction: 'request_changes',
      reason,
      notes
    });

    return { reviewState: nextState, decision };
  });

  await logActivity(userId, 'question_changes_requested', 'question', questionId, { reason });
  return result;
}

export async function reopenReview(userId, questionId, { notes = '' }) {
  const state = await reviewRepository.findReviewState(questionId, userId);
  if (!state) {
    throw new ApiError(404, 'Question not found or access denied.');
  }

  const previousStatus = state.review_status || 'pending_review';

  const result = await reviewRepository.applyReviewTransitionTransaction(async (client) => {
    const nextState = await reviewRepository.upsertReviewState(client, {
      questionId,
      userId,
      reviewStatus: 'in_review',
      approvedRevisionId: null,
      reviewedBy: userId,
      reviewedAt: null,
      reviewNotes: notes || state.review_notes || null,
      rejectionReason: null
    });

    const decision = await reviewRepository.insertReviewDecision(client, {
      questionId,
      revisionId: state.active_revision_id,
      userId,
      previousStatus,
      newStatus: 'in_review',
      decisionAction: 'reopen',
      notes
    });

    return { reviewState: nextState, decision };
  });

  await logActivity(userId, 'question_review_reopened', 'question', questionId, {});
  return result;
}

export async function bulkReviewAction(userId, { questionIds, action, reason = '', notes = '', overrideNonCritical = false }) {
  if (questionIds.length > reviewPolicyConfig.maxBulkItems) {
    throw new ApiError(400, `Bulk review supports at most ${reviewPolicyConfig.maxBulkItems} items at once.`);
  }

  const results = [];
  let succeededCount = 0;
  let failedCount = 0;

  for (const questionId of questionIds) {
    try {
      if (action === 'approve') {
        await approveQuestion(userId, questionId, { notes, overrideNonCritical });
      } else if (action === 'reject') {
        await rejectQuestion(userId, questionId, { reason, notes });
      } else if (action === 'request_changes') {
        await requestChanges(userId, questionId, { reason, notes });
      }
      succeededCount++;
      results.push({ questionId, status: 'succeeded' });
    } catch (err) {
      failedCount++;
      results.push({
        questionId,
        status: 'failed',
        error: err.message || 'Review action failed',
        code: err.errorCode || 'REVIEW_ACTION_FAILED'
      });
    }
  }

  return {
    action,
    totalCount: questionIds.length,
    succeededCount,
    failedCount,
    results
  };
}
