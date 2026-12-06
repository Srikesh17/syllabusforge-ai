import { CRITIC_SYSTEM_PROMPT } from '../prompts/critic.system.js';
import { CRITIC_RUBRIC_PROMPT } from '../prompts/criticRubric.js';
import { MCQ_CRITIC_RULES } from '../prompts/mcqCritic.prompt.js';
import { DEBUGGING_CRITIC_RULES } from '../prompts/debuggingCritic.prompt.js';
import { REGENERATION_SYSTEM_PROMPT } from '../prompts/regeneration.prompt.js';
import { MCQ_PROMPT_RULES } from '../prompts/mcq.prompt.js';
import { DEBUGGING_PROMPT_RULES } from '../prompts/debugging.prompt.js';
import { formatSectionsForPrompt } from './sourceSectionBuilder.js';

export function buildCriticPrompt({ questionSnapshot, sections, generationConfig }) {
  const typeRules = questionSnapshot.questionType === 'debugging'
    ? DEBUGGING_CRITIC_RULES
    : MCQ_CRITIC_RULES;

  const formattedSections = formatSectionsForPrompt(sections);

  const userPrompt = [
    CRITIC_RUBRIC_PROMPT,
    '',
    typeRules,
    '',
    `<ORIGINAL_CONFIGURATION>`,
    `Question Type: ${questionSnapshot.questionType}`,
    `Target Difficulty: ${generationConfig?.difficulty || questionSnapshot.difficulty}`,
    `Target Bloom's Level: ${generationConfig?.bloomLevel || questionSnapshot.bloomLevel}`,
    `Target Audience: ${generationConfig?.targetAudience || 'intermediate'}`,
    `</ORIGINAL_CONFIGURATION>`,
    '',
    `<QUESTION_UNDER_REVIEW>`,
    JSON.stringify(questionSnapshot, null, 2),
    `</QUESTION_UNDER_REVIEW>`,
    '',
    `<SOURCE_CONTENT>`,
    formattedSections,
    `</SOURCE_CONTENT>`
  ].join('\n');

  return {
    systemInstruction: CRITIC_SYSTEM_PROMPT,
    userPrompt
  };
}

export function buildCriticRepairPrompt({ originalPrompt, validationErrors, rawResponse }) {
  return [
    originalPrompt,
    '',
    'Your previous audit JSON output failed deterministic validation with the following errors:',
    ...validationErrors.map((e, i) => `${i + 1}. ${e}`),
    '',
    'Previous invalid output excerpt:',
    typeof rawResponse === 'string' ? rawResponse.slice(0, 2000) : '',
    '',
    'Fix all listed errors and return ONLY the corrected valid audit JSON object. Every sourceEvidence quote on issues must appear verbatim in <SOURCE_CONTENT>.'
  ].join('\n');
}

export function buildRegenerationPrompt({
  questionSnapshot,
  auditReport,
  issues,
  sections,
  generationConfig,
  assessmentTitle
}) {
  const typeRules = questionSnapshot.questionType === 'debugging'
    ? DEBUGGING_PROMPT_RULES
    : MCQ_PROMPT_RULES;

  const formattedSections = formatSectionsForPrompt(sections);

  const feedbackSummary = {
    overallScore: auditReport.overall_score,
    qualityOutcome: auditReport.quality_outcome,
    summary: auditReport.summary,
    answerAssessment: auditReport.answer_assessment,
    issues: (issues || []).map((iss) => ({
      category: iss.category,
      severity: iss.severity,
      affectedField: iss.affected_field,
      description: iss.description,
      suggestedFix: iss.suggested_fix
    }))
  };

  const userPrompt = [
    `Assessment Title: ${assessmentTitle}`,
    `Target Question Type: ${questionSnapshot.questionType}`,
    `Target Difficulty: ${generationConfig?.difficulty || questionSnapshot.difficulty}`,
    `Target Bloom's Level: ${generationConfig?.bloomLevel || questionSnapshot.bloomLevel}`,
    `Target Audience: ${generationConfig?.targetAudience || 'intermediate'}`,
    questionSnapshot.questionType === 'debugging'
      ? `Programming Language: ${questionSnapshot.questionData?.language || generationConfig?.programmingLanguage || 'python'}`
      : '',
    '',
    typeRules,
    '',
    `<PREVIOUS_QUESTION_REVISION>`,
    JSON.stringify(questionSnapshot, null, 2),
    `</PREVIOUS_QUESTION_REVISION>`,
    '',
    `<CRITIC_FEEDBACK>`,
    JSON.stringify(feedbackSummary, null, 2),
    `</CRITIC_FEEDBACK>`,
    '',
    `<SOURCE_CONTENT>`,
    formattedSections,
    `</SOURCE_CONTENT>`,
    '',
    'Return ONLY a valid assessment JSON object with status "success" and exactly 1 improved question in "questions".'
  ]
    .filter(Boolean)
    .join('\n');

  return {
    systemInstruction: REGENERATION_SYSTEM_PROMPT,
    userPrompt
  };
}
