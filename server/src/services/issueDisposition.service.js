import { ApiError } from '../utils/ApiError.js';
import * as reviewRepository from '../repositories/review.repository.js';

export async function updateIssueDisposition(userId, issueId, { disposition, reason = '' }) {
  const issue = await reviewRepository.findAuditIssueForUser(issueId, userId);
  if (!issue) {
    throw new ApiError(404, 'Audit issue not found or access denied.');
  }

  const saved = await reviewRepository.upsertIssueDisposition({
    auditIssueId: issueId,
    questionId: issue.question_id,
    revisionId: issue.question_revision_id,
    userId,
    disposition,
    reason: reason || null
  });

  return saved;
}
