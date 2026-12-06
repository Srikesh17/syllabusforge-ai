import { getGeminiClient, isGeminiConfigured } from '../config/gemini.js';
import { env } from '../config/env.js';
import { GEMINI_ASSESSMENT_JSON_SCHEMA } from '../validators/assessment.validator.js';
import { GEMINI_AUDIT_JSON_SCHEMA } from '../validators/auditResponse.validator.js';

let customGeneratorOverride = null;
let customCriticOverride = null;

export function setGeminiGeneratorOverride(fn) {
  customGeneratorOverride = fn;
}

export function clearGeminiGeneratorOverride() {
  customGeneratorOverride = null;
}

export function setGeminiCriticOverride(fn) {
  customCriticOverride = fn;
}

export function clearGeminiCriticOverride() {
  customCriticOverride = null;
}

function classifyProviderError(err, latencyMs) {
  const msg = String(err?.message || '').toLowerCase();
  const status = err?.status || err?.statusCode;

  if (err.name === 'AbortError' || msg.includes('abort') || msg.includes('timeout')) {
    return { ok: false, errorCategory: 'timeout', message: 'AI request timed out.', latencyMs };
  }
  if (status === 429 || msg.includes('quota') || msg.includes('rate limit') || msg.includes('resource_exhausted')) {
    return { ok: false, errorCategory: 'rate_limited', message: 'AI provider rate limit exceeded. Please try again shortly.', latencyMs };
  }
  if (status === 401 || status === 403 || msg.includes('api key') || msg.includes('permission_denied') || msg.includes('unauthenticated')) {
    return { ok: false, errorCategory: 'invalid_credentials', message: 'AI provider authentication failed.', latencyMs };
  }
  if (status === 404 || msg.includes('not found') || msg.includes('unsupported')) {
    return { ok: false, errorCategory: 'unsupported_model', message: 'Configured AI model is unavailable.', latencyMs };
  }
  return { ok: false, errorCategory: 'provider_error', message: 'AI provider encountered an error.', latencyMs };
}

export async function generateStructuredAssessment({ systemInstruction, userPrompt }) {
  if (customGeneratorOverride) {
    return customGeneratorOverride({ systemInstruction, userPrompt });
  }

  if (!isGeminiConfigured()) {
    return { ok: false, errorCategory: 'missing_credentials', message: 'AI generation provider is not configured.' };
  }

  const ai = getGeminiClient();
  const startTime = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), env.GEMINI_TIMEOUT_MS);

  try {
    const response = await ai.models.generateContent({
      model: env.GEMINI_MODEL,
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseJsonSchema: GEMINI_ASSESSMENT_JSON_SCHEMA,
        maxOutputTokens: env.GENERATOR_MAX_OUTPUT_TOKENS,
        temperature: 0.2,
        abortSignal: controller.signal
      }
    });

    clearTimeout(timeoutId);
    const latencyMs = Date.now() - startTime;
    const usage = response.usageMetadata || {};

    return {
      ok: true,
      rawText: response.text || '',
      modelName: env.GEMINI_MODEL,
      inputTokens: typeof usage.promptTokenCount === 'number' ? usage.promptTokenCount : null,
      outputTokens: typeof usage.candidatesTokenCount === 'number' ? usage.candidatesTokenCount : null,
      latencyMs
    };
  } catch (err) {
    clearTimeout(timeoutId);
    return classifyProviderError(err, Date.now() - startTime);
  }
}

export async function generateStructuredAudit({ systemInstruction, userPrompt }) {
  if (customCriticOverride) {
    return customCriticOverride({ systemInstruction, userPrompt });
  }

  if (!isGeminiConfigured()) {
    return { ok: false, errorCategory: 'missing_credentials', message: 'AI audit provider is not configured.' };
  }

  const criticModel = (env.CRITIC_MODEL && env.CRITIC_MODEL.trim()) || env.GEMINI_MODEL;
  const ai = getGeminiClient();
  const startTime = Date.now();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), env.CRITIC_TIMEOUT_MS);

  try {
    const response = await ai.models.generateContent({
      model: criticModel,
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseJsonSchema: GEMINI_AUDIT_JSON_SCHEMA,
        maxOutputTokens: env.CRITIC_MAX_OUTPUT_TOKENS,
        temperature: 0.1,
        abortSignal: controller.signal
      }
    });

    clearTimeout(timeoutId);
    const latencyMs = Date.now() - startTime;
    const usage = response.usageMetadata || {};

    return {
      ok: true,
      rawText: response.text || '',
      modelName: criticModel,
      inputTokens: typeof usage.promptTokenCount === 'number' ? usage.promptTokenCount : null,
      outputTokens: typeof usage.candidatesTokenCount === 'number' ? usage.candidatesTokenCount : null,
      latencyMs
    };
  } catch (err) {
    clearTimeout(timeoutId);
    return classifyProviderError(err, Date.now() - startTime);
  }
}
