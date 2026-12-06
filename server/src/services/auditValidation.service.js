import { parseModelJsonResponse } from '../utils/responseParser.js';
import { auditResponseSchema } from '../validators/auditResponse.validator.js';
import { calculateQualityAssessment } from './qualityScoring.service.js';

function normalizeWhitespace(text) {
  return String(text || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export function validateAuditResponse(rawText, sections) {
  const parsedResult = parseModelJsonResponse(rawText);
  if (!parsedResult.success) {
    return {
      valid: false,
      errorCategory: 'invalid_json',
      errors: [parsedResult.error]
    };
  }

  const schemaResult = auditResponseSchema.safeParse(parsedResult.data);
  if (!schemaResult.success) {
    const schemaErrors = schemaResult.error.errors.map(
      (e) => `${e.path.join('.') || 'root'}: ${e.message}`
    );
    return {
      valid: false,
      errorCategory: 'invalid_schema',
      errors: schemaErrors
    };
  }

  const payload = schemaResult.data;

  const sectionMap = new Map();
  for (const s of sections || []) {
    sectionMap.set(s.sectionId, normalizeWhitespace(s.text));
  }

  const evidenceErrors = [];
  payload.issues.forEach((issue, idx) => {
    if (Array.isArray(issue.sourceEvidence) && issue.sourceEvidence.length > 0) {
      issue.sourceEvidence.forEach((ev) => {
        const sectionText = sectionMap.get(ev.sectionId);
        if (!sectionText) {
          evidenceErrors.push(`Issue ${idx + 1}: Referenced sectionId "${ev.sectionId}" does not exist in source snapshot.`);
        } else {
          const normQuote = normalizeWhitespace(ev.quote);
          if (!sectionText.includes(normQuote)) {
            evidenceErrors.push(`Issue ${idx + 1}: Quoted excerpt "${ev.quote.slice(0, 60)}" was not found in ${ev.sectionId}.`);
          }
        }
      });
    }
  });

  if (evidenceErrors.length > 0) {
    return {
      valid: false,
      errorCategory: 'invalid_evidence',
      errors: evidenceErrors
    };
  }

  const scored = calculateQualityAssessment(payload);

  return {
    valid: true,
    data: {
      ...payload,
      issues: scored.issues,
      overallScore: scored.overallScore,
      qualityOutcome: scored.qualityOutcome,
      rubricVersion: scored.rubricVersion,
      scoringPolicyVersion: scored.scoringPolicyVersion
    }
  };
}
