import { apiClient } from './apiClient';

export const assessmentApi = {
  list: () => apiClient('/assessments'),
  create: (payload) => apiClient('/assessments', { method: 'POST', body: payload }),
  getById: (assessmentId) => apiClient(`/assessments/${assessmentId}`),
  update: (assessmentId, payload) =>
    apiClient(`/assessments/${assessmentId}`, { method: 'PATCH', body: payload }),
  remove: (assessmentId) =>
    apiClient(`/assessments/${assessmentId}`, { method: 'DELETE' }),
  updateItems: (assessmentId, items) =>
    apiClient(`/assessments/${assessmentId}/items`, { method: 'PUT', body: { items } }),
  publish: (assessmentId) =>
    apiClient(`/assessments/${assessmentId}/publish`, { method: 'POST' }),
  previewVersion: (versionId, variant = 'student') =>
    apiClient(`/assessment-versions/${versionId}/preview`, { params: { variant } })
};
