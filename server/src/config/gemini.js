import { GoogleGenAI } from '@google/genai';
import { env } from './env.js';

let clientInstance = null;

export function isGeminiConfigured() {
  return Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim().length > 0);
}

export function getGeminiClient() {
  if (!isGeminiConfigured()) {
    return null;
  }
  if (!clientInstance) {
    clientInstance = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY.trim() });
  }
  return clientInstance;
}
