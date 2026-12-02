import { apiClient } from './apiClient.js';

export const generationApi = {
  async checkHealth() {
    return apiClient('/health');
  },

  async create(data) {
    return apiClient('/generations', {
      method: 'POST',
      body: data
    });
  },

  async list(query = {}) {
    return apiClient('/generations', { params: query });
  },

  async getById(id) {
    return apiClient(`/generations/${id}`);
  },

  async getQuestions(id) {
    return apiClient(`/generations/${id}/questions`);
  },

  async retry(id) {
    return apiClient(`/generations/${id}/retry`, {
      method: 'POST'
    });
  }
};
