import { ApiError } from '../utils/ApiError.js';
import { compareQuestionRevisions } from '../utils/revisionComparator.js';
import * as questionRepository from '../repositories/question.repository.js';
import * as revisionRepository from '../repositories/questionRevision.repository.js';
import * as auditRepository from '../repositories/audit.repository.js';
import * as auditIssueRepository from '../repositories/auditIssue.repository.js';

export async function listRevisions(userId, questionId) {
  const question = await questionRepository.findQuestionById(questionId, userId);
  if (!question) {
    throw new ApiError(404, 'Question not found or access denied.');
  }
  const revisions = await revisionRepository.listRevisionsByQuestionId(questionId, userId);
  return {
    questionId,
    activeRevisionId: question.active_revision_id,
    revisions
  };
}

export async function getRevisionById(userId, questionId, revisionId) {
  const revision = await revisionRepository.findRevisionById(revisionId, userId);
  if (!revision || revision.question_id !== questionId) {
    throw new ApiError(404, 'Question revision not found or access denied.');
  }
  return revision;
}

export async function selectActiveRevision(userId, questionId, { revisionId, expectedActiveRevisionId }) {
  const question = await questionRepository.findQuestionById(questionId, userId);
  if (!question) {
    throw new ApiError(404, 'Question not found or access denied.');
  }

  const revision = await revisionRepository.findRevisionById(revisionId, userId);
  if (!revision || revision.question_id !== questionId) {
    throw new ApiError(404, 'Target revision does not belong to this question.');
  }

  const updated = await revisionRepository.setActiveRevision(
    questionId,
    revisionId,
    expectedActiveRevisionId !== undefined ? expectedActiveRevisionId : question.active_revision_id
  );

  if (!updated) {
    throw new ApiError(409, 'Active revision selection conflict. Please refresh.', 'VERSION_CONFLICT');
  }

  return updated;
}

export async function compareRevisions(userId, questionId, baseRevisionId, targetRevisionId) {
  const baseRev = await revisionRepository.findRevisionById(baseRevisionId, userId);
  const targetRev = await revisionRepository.findRevisionById(targetRevisionId, userId);

  if (!baseRev || !targetRev || baseRev.question_id !== questionId || targetRev.question_id !== questionId) {
    throw new ApiError(404, 'Revisions not found for comparison.');
  }

  const baseAudits = await auditRepository.listAuditsByQuestionId(questionId, userId, { revisionId: baseRevisionId, limit: 1 });
  const targetAudits = await auditRepository.listAuditsByQuestionId(questionId, userId, { revisionId: targetRevisionId, limit: 1 });

  const baseAudit = baseAudits.audits[0] || null;
  const targetAudit = targetAudits.audits[0] || null;

  if (baseAudit) {
    baseAudit.issues = await auditIssueRepository.listIssuesByReportId(baseAudit.id);
  }
  if (targetAudit) {
    targetAudit.issues = await auditIssueRepository.listIssuesByReportId(targetAudit.id);
  }

  const comparison = compareQuestionRevisions(baseRev, targetRev, baseAudit, targetAudit);

  return {
    baseRevision: baseRev,
    targetRevision: targetRev,
    baseAudit,
    targetAudit,
    comparison
  };
}
