import { env } from './env.js';

export const RUBRIC_VERSION = 'rubric-v1.0';
export const SCORING_POLICY_VERSION = 'policy-v1.0';

export const RUBRIC_WEIGHTS = {
  factualCorrectness: 25,
  answerConsistency: 20,
  sourceGrounding: 20,
  clarity: 10,
  questionTypeQuality: 10,
  bloomAlignment: 5,
  difficultyAlignment: 5,
  explanationQuality: 5
};

export const ESSENTIAL_DIMENSIONS = [
  'factualCorrectness',
  'answerConsistency',
  'sourceGrounding'
];

export const ISSUE_CATEGORIES = [
  'incorrect_answer',
  'factual_error',
  'unsupported_claim',
  'fabricated_evidence',
  'invalid_source_reference',
  'ambiguous_question',
  'multiple_correct_answers',
  'no_correct_answer',
  'duplicate_options',
  'weak_distractors',
  'explanation_mismatch',
  'invalid_code',
  'incorrect_bug_identification',
  'incorrect_code_correction',
  'difficulty_mismatch',
  'bloom_mismatch',
  'insufficient_source',
  'unsafe_content',
  'other'
];

export const MINIMUM_CATEGORY_SEVERITY = {
  incorrect_answer: 'critical',
  multiple_correct_answers: 'critical',
  no_correct_answer: 'critical',
  fabricated_evidence: 'critical',
  incorrect_code_correction: 'critical',
  invalid_code: 'critical',
  unsafe_content: 'critical',
  factual_error: 'major',
  unsupported_claim: 'major',
  invalid_source_reference: 'major',
  ambiguous_question: 'major',
  weak_distractors: 'major',
  explanation_mismatch: 'major',
  incorrect_bug_identification: 'major'
};

export const QUALITY_THRESHOLDS = {
  passScore: env.CRITIC_PASS_SCORE,
  criticalScore: env.CRITIC_CRITICAL_SCORE,
  minEssentialDimensionScore: env.CRITIC_MIN_ESSENTIAL_DIMENSION_SCORE
};
