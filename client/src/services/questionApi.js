import { apiClient } from './apiClient.js';

export const questionApi = {
  async list(query = {}) {
    return apiClient('/questions', { params: query });
  },

  async getById(id) {
    return apiClient(`/questions/${id}`);
  }
};
