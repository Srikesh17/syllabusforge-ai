import { apiClient } from './apiClient.js';

export const auditApi = {
  async listWorkspace(query = {}) {
    return apiClient('/audits', { params: query });
  },

  async getReport(auditId) {
    return apiClient(`/audits/${auditId}`);
  },

  async auditQuestion(questionId, { revisionId, requestId }) {
    return apiClient(`/questions/${questionId}/audits`, {
      method: 'POST',
      body: { revisionId, requestId }
    });
  },

  async auditBatch(batchId, { requestId }) {
    return apiClient(`/generations/${batchId}/audits`, {
      method: 'POST',
      body: { requestId }
    });
  },

  async getQuestionAudits(questionId, query = {}) {
    return apiClient(`/questions/${questionId}/audits`, { params: query });
  },

  async getJob(jobId) {
    return apiClient(`/audit-jobs/${jobId}`);
  },

  async retryJob(jobId) {
    return apiClient(`/audit-jobs/${jobId}/retry`, {
      method: 'POST'
    });
  }
};
