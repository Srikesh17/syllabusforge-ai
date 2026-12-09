import { validateGeneratedAssessment } from './generationValidation.service.js';

export function evaluateAgainstReference(generatedContent, expectedOutcome = {}, sourceContent = '') {
  const questions = Array.isArray(generatedContent?.questions) ? generatedContent.questions : [];
  const deterministic = validateGeneratedAssessment(
    { questions },
    sourceContent ? [{ sectionId: 'section-1', content: sourceContent }] : [],
    { expectedCount: questions.length || 1 }
  );

  const schemaValid = Boolean(generatedContent && Array.isArray(generatedContent.questions) && questions.length > 0);
  const sourceRefValid = deterministic.valid || !deterministic.errors?.some((e) => String(e).includes('sourceEvidence'));

  let referenceMatch = null;
  if (expectedOutcome.expectedCorrectOptionId && questions[0]?.type === 'mcq') {
    referenceMatch = questions[0].correctOptionId === expectedOutcome.expectedCorrectOptionId;
  }

  return {
    schemaValid,
    sourceRefValid,
    deterministicValid: deterministic.valid,
    deterministicErrors: deterministic.errors || [],
    referenceMatch
  };
}
