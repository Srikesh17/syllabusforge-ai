import { INITIAL_QUESTIONS } from '../data/mockAssessments.js';
import { MOCK_AUDIT_REPORTS } from '../data/mockAuditReports.js';
import { simulateDelay } from './apiConfig.js';

const STORAGE_KEY = 'syllabusforge_questions_demo_v1';

export const assessmentService = {
  getStoredQuestions() {
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          return JSON.parse(stored);
        }
      }
    } catch {
      // Fallback if localStorage is disabled or corrupted
    }
    return INITIAL_QUESTIONS;
  },

  saveStoredQuestions(questions) {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(questions));
      }
    } catch {
      // LocalStorage error handling
    }
  },

  async fetchQuestions() {
    await simulateDelay(10);
    return this.getStoredQuestions();
  },

  async updateQuestionStatus(questionId, newStatus) {
    await simulateDelay(10);
    const questions = this.getStoredQuestions();
    const updated = questions.map(q => q.id === questionId ? { ...q, status: newStatus } : q);
    this.saveStoredQuestions(updated);
    return updated;
  },

  async updateQuestionContent(questionId, updatedData) {
    await simulateDelay(10);
    const questions = this.getStoredQuestions();
    const updated = questions.map(q => q.id === questionId ? { ...q, ...updatedData } : q);
    this.saveStoredQuestions(updated);
    return updated;
  },

  async fetchAuditReport(questionId) {
    await simulateDelay(10);
    return MOCK_AUDIT_REPORTS[questionId] || null;
  },

  async resetDemoData() {
    await simulateDelay(10);
    this.saveStoredQuestions(INITIAL_QUESTIONS);
    return INITIAL_QUESTIONS;
  }
};
