import { apiClient } from './apiClient';

export const reviewApi = {
  listQueue: (params) => apiClient('/reviews', { params }),
  getDetail: (questionId) => apiClient(`/reviews/${questionId}`),
  startReview: (questionId) => apiClient(`/reviews/${questionId}/start`, { method: 'POST' }),
  commitRevision: (questionId, payload) =>
    apiClient(`/questions/${questionId}/revisions`, { method: 'POST', body: payload }),
  getDraft: (questionId) => apiClient(`/reviews/${questionId}/draft`),
  saveDraft: (questionId, payload) =>
    apiClient(`/reviews/${questionId}/draft`, { method: 'PUT', body: payload }),
  discardDraft: (questionId) =>
    apiClient(`/reviews/${questionId}/draft`, { method: 'DELETE' }),
  approve: (questionId, payload = {}) =>
    apiClient(`/reviews/${questionId}/approve`, { method: 'POST', body: payload }),
  reject: (questionId, payload) =>
    apiClient(`/reviews/${questionId}/reject`, { method: 'POST', body: payload }),
  requestChanges: (questionId, payload) =>
    apiClient(`/reviews/${questionId}/request-changes`, { method: 'POST', body: payload }),
  reopen: (questionId, payload = {}) =>
    apiClient(`/reviews/${questionId}/reopen`, { method: 'POST', body: payload }),
  bulkAction: (payload) =>
    apiClient('/reviews/bulk', { method: 'POST', body: payload }),
  updateIssueDisposition: (issueId, payload) =>
    apiClient(`/reviews/issues/${issueId}/disposition`, { method: 'PATCH', body: payload }),
  startSession: (questionId) =>
    apiClient(`/reviews/${questionId}/sessions`, { method: 'POST' }),
  heartbeat: (sessionId, elapsedSeconds = 30) =>
    apiClient(`/review-sessions/${sessionId}/heartbeat`, {
      method: 'POST',
      body: { elapsedSeconds }
    }),
  endSession: (sessionId) =>
    apiClient(`/review-sessions/${sessionId}/end`, { method: 'POST' })
};
