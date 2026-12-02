import { parseModelJsonResponse } from '../utils/responseParser.js';
import { assessmentOutputSchema } from '../validators/assessment.validator.js';
import { verifySourceEvidence } from './sourceGrounding.service.js';

export function validateGeneratedAssessment(rawText, config, sections) {
  const parsedResult = parseModelJsonResponse(rawText);
  if (!parsedResult.success) {
    return {
      valid: false,
      errorCategory: 'invalid_json',
      errors: [parsedResult.error]
    };
  }

  const schemaResult = assessmentOutputSchema.safeParse(parsedResult.data);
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

  if (payload.status === 'insufficient_source') {
    return {
      valid: true,
      insufficientSource: true,
      data: payload
    };
  }

  const errors = [];

  if (payload.questions.length !== config.questionCount) {
    errors.push(
      `Expected ${config.questionCount} questions, but received ${payload.questions.length}.`
    );
  }

  if (config.questionType === 'mcq') {
    const nonMcq = payload.questions.filter((q) => q.type !== 'mcq');
    if (nonMcq.length > 0) {
      errors.push('All generated questions must have type "mcq".');
    }
  } else if (config.questionType === 'debugging') {
    const nonDebug = payload.questions.filter((q) => q.type !== 'debugging');
    if (nonDebug.length > 0) {
      errors.push('All generated questions must have type "debugging".');
    }
  } else if (config.questionType === 'mixed' && config.typeDistribution) {
    const mcqCount = payload.questions.filter((q) => q.type === 'mcq').length;
    const debugCount = payload.questions.filter((q) => q.type === 'debugging').length;
    if (mcqCount !== config.typeDistribution.mcq || debugCount !== config.typeDistribution.debugging) {
      errors.push(
        `Expected ${config.typeDistribution.mcq} MCQ(s) and ${config.typeDistribution.debugging} debugging question(s), received ${mcqCount} MCQ(s) and ${debugCount} debugging question(s).`
      );
    }
  }

  const seenStatements = new Set();
  payload.questions.forEach((q, idx) => {
    const normStmt = q.question.trim().toLowerCase();
    if (seenStatements.has(normStmt)) {
      errors.push(`Question ${idx + 1}: Duplicate question statement detected within batch.`);
    }
    seenStatements.add(normStmt);

    if (q.type === 'debugging' && config.programmingLanguage && q.language !== config.programmingLanguage) {
      errors.push(
        `Question ${idx + 1}: Expected language "${config.programmingLanguage}", received "${q.language}".`
      );
    }
  });

  if (errors.length > 0) {
    return {
      valid: false,
      errorCategory: 'invalid_schema',
      errors
    };
  }

  const grounding = verifySourceEvidence(payload.questions, sections);
  if (!grounding.valid) {
    return {
      valid: false,
      errorCategory: 'invalid_evidence',
      errors: grounding.errors
    };
  }

  return {
    valid: true,
    insufficientSource: false,
    data: payload
  };
}
