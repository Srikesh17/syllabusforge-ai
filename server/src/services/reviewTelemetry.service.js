import { ApiError } from '../utils/ApiError.js';
import { reviewPolicyConfig } from '../config/reviewPolicy.js';
import * as questionRepository from '../repositories/question.repository.js';
import * as reviewRepository from '../repositories/review.repository.js';
import * as reviewSessionRepository from '../repositories/reviewSession.repository.js';

export async function startReviewSession(userId, questionId) {
  const question = await questionRepository.findQuestionById(questionId, userId);
  if (!question) {
    throw new ApiError(404, 'Question not found or access denied.');
  }
  await reviewRepository.ensureReviewState(null, questionId, userId);
  return reviewSessionRepository.createSession(questionId, userId);
}

export async function recordSessionHeartbeat(userId, sessionId, elapsedSeconds = reviewPolicyConfig.heartbeatSeconds) {
  const session = await reviewSessionRepository.findSessionById(sessionId, userId);
  if (!session) {
    throw new ApiError(404, 'Review session not found or access denied.');
  }
  if (session.status !== 'active') {
    return session;
  }

  const nowMs = Date.now();
  const lastBeatMs = new Date(session.last_heartbeat_at).getTime();
  const wallDeltaSec = Math.max(0, Math.floor((nowMs - lastBeatMs) / 1000));
  const cappedByWall = Math.min(elapsedSeconds, Math.max(wallDeltaSec + 5, 1));
  const cappedIncrement = Math.min(
    Math.max(0, cappedByWall),
    reviewPolicyConfig.heartbeatSeconds,
    reviewPolicyConfig.idleTimeoutSeconds
  );

  const updated = await reviewSessionRepository.recordHeartbeat(sessionId, userId, cappedIncrement);
  return updated || session;
}

export async function endReviewSession(userId, sessionId) {
  const session = await reviewSessionRepository.findSessionById(sessionId, userId);
  if (!session) {
    throw new ApiError(404, 'Review session not found or access denied.');
  }
  if (session.status === 'ended') {
    return session;
  }
  return reviewSessionRepository.endSession(sessionId, userId);
}
