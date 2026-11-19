export const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL)
  ? import.meta.env.VITE_API_URL
  : 'http://localhost:5000/api';

export const isProduction = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.PROD)
  ? import.meta.env.PROD
  : false;

/**
 * Utility to simulate network latency for realistic UX feedback
 */
export const simulateDelay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms));
