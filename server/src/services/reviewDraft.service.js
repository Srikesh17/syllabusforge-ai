import { ApiError } from '../utils/ApiError.js';
import * as questionRepository from '../repositories/question.repository.js';
import * as reviewDraftRepository from '../repositories/reviewDraft.repository.js';

export async function getDraft(userId, questionId) {
  const question = await questionRepository.findQuestionById(questionId, userId);
  if (!question) {
    throw new ApiError(404, 'Question not found or access denied.');
  }
  return reviewDraftRepository.findDraft(questionId, userId);
}

export async function saveDraft(userId, questionId, { baseRevisionId, draftSnapshot, editReason, expectedVersion }) {
  const question = await questionRepository.findQuestionById(questionId, userId);
  if (!question) {
    throw new ApiError(404, 'Question not found or access denied.');
  }

  const { draft, conflict } = await reviewDraftRepository.upsertDraft({
    questionId,
    userId,
    baseRevisionId,
    draftSnapshot,
    editReason,
    expectedVersion
  });

  if (conflict) {
    throw new ApiError(
      409,
      'Review draft version conflict. Reload the latest draft.',
      'DRAFT_VERSION_CONFLICT',
      { latestDraft: draft }
    );
  }

  return draft;
}

export async function discardDraft(userId, questionId) {
  const question = await questionRepository.findQuestionById(questionId, userId);
  if (!question) {
    throw new ApiError(404, 'Question not found or access denied.');
  }
  await reviewDraftRepository.deleteDraft(null, questionId, userId);
  return { discarded: true };
}
