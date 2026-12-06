import { apiClient } from './apiClient.js';

export const regenerationApi = {
  async regenerate(questionId, { revisionId, auditReportId, requestId }) {
    return apiClient(`/questions/${questionId}/regenerate`, {
      method: 'POST',
      body: { revisionId, auditReportId, requestId }
    });
  },

  async getStatus(id) {
    return apiClient(`/regenerations/${id}`);
  },

  async listRevisions(questionId) {
    return apiClient(`/questions/${questionId}/revisions`);
  },

  async compareRevisions(questionId, baseRevisionId, targetRevisionId) {
    return apiClient(`/questions/${questionId}/revisions/compare`, {
      params: { baseRevisionId, targetRevisionId }
    });
  },

  async selectActiveRevision(questionId, { revisionId, expectedActiveRevisionId }) {
    return apiClient(`/questions/${questionId}/active-revision`, {
      method: 'PATCH',
      body: { revisionId, expectedActiveRevisionId }
    });
  }
};
