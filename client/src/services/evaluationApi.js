import { apiClient, downloadFile } from './apiClient';

export const evaluationApi = {
  listDatasets: () => apiClient('/evaluation/datasets'),
  getDataset: (id) => apiClient(`/evaluation/datasets/${id}`),
  listRuns: () => apiClient('/evaluation/runs'),
  createRun: (payload) => apiClient('/evaluation/runs', { method: 'POST', body: payload }),
  getRun: (id) => apiClient(`/evaluation/runs/${id}`),
  cancelRun: (id) => apiClient(`/evaluation/runs/${id}/cancel`, { method: 'POST' }),
  compareRuns: (runA, runB) => apiClient('/evaluation/compare', { params: { runA, runB } }),
  exportRun: (id, format = 'json') =>
    downloadFile(`/evaluation/runs/${id}/export?format=${format}`, { method: 'GET' })
};
