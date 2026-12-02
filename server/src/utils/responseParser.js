export function parseModelJsonResponse(rawText) {
  if (!rawText || typeof rawText !== 'string') {
    return { success: false, error: 'Empty model response' };
  }

  let cleaned = rawText.trim();

  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
  }

  try {
    const parsed = JSON.parse(cleaned);
    return { success: true, data: parsed };
  } catch (err) {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      try {
        const sliced = cleaned.slice(firstBrace, lastBrace + 1);
        const parsed = JSON.parse(sliced);
        return { success: true, data: parsed };
      } catch {
        return { success: false, error: 'Invalid JSON structure in model response' };
      }
    }
    return { success: false, error: 'Invalid JSON structure in model response' };
  }
}
