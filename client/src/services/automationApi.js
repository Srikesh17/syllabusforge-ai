import { apiClient } from './apiClient';

export const automationApi = {
  list: () => apiClient('/automations'),
  create: (payload) => apiClient('/automations', { method: 'POST', body: payload }),
  update: (id, payload) => apiClient(`/automations/${id}`, { method: 'PATCH', body: payload }),
  enable: (id) => apiClient(`/automations/${id}/enable`, { method: 'POST' }),
  pause: (id) => apiClient(`/automations/${id}/pause`, { method: 'POST' }),
  archive: (id) => apiClient(`/automations/${id}/archive`, { method: 'POST' }),
  trigger: (id, requestId) =>
    apiClient(`/automations/${id}/run`, { method: 'POST', body: { requestId } }),
  listRuns: (params) => apiClient('/automation-runs', { params }),
  getRun: (runId) => apiClient(`/automation-runs/${runId}`),
  cancelRun: (runId) => apiClient(`/automation-runs/${runId}/cancel`, { method: 'POST' })
};
