import { apiClient } from './apiClient';

export const benchmarkApi = {
  list: () => apiClient('/benchmarks'),
  create: (payload) => apiClient('/benchmarks', { method: 'POST', body: payload }),
  start: (id) => apiClient(`/benchmarks/${id}/start`, { method: 'POST' }),
  finish: (id, payload) => apiClient(`/benchmarks/${id}/finish`, { method: 'POST', body: payload }),
  comparison: () => apiClient('/benchmarks/comparison')
};
