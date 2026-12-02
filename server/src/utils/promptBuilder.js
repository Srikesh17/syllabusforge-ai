import { GENERATOR_SYSTEM_PROMPT } from '../prompts/generator.system.js';
import { MCQ_PROMPT_RULES } from '../prompts/mcq.prompt.js';
import { DEBUGGING_PROMPT_RULES } from '../prompts/debugging.prompt.js';
import { BLOOM_LEVELS } from '../prompts/bloomTaxonomy.js';
import { formatSectionsForPrompt } from './sourceSectionBuilder.js';

export function getDifficultyDistributionPlan(difficulty, totalCount) {
  if (difficulty !== 'mixed') {
    return { [difficulty]: totalCount };
  }
  const easyCount = Math.floor(totalCount * 0.3);
  const hardCount = Math.floor(totalCount * 0.25);
  const mediumCount = totalCount - easyCount - hardCount;
  return {
    easy: easyCount,
    medium: mediumCount,
    hard: hardCount
  };
}

export function buildGenerationPrompt({
  assessmentTitle,
  documentTitle,
  subject,
  topic,
  learningObjectives,
  sections,
  config
}) {
  const bloomMeta = BLOOM_LEVELS[config.bloomLevel] || BLOOM_LEVELS.apply;
  const diffPlan = getDifficultyDistributionPlan(config.difficulty, config.questionCount);

  const typeRules = [];
  if (config.questionType === 'mcq' || config.questionType === 'mixed') {
    typeRules.push(MCQ_PROMPT_RULES);
  }
  if (config.questionType === 'debugging' || config.questionType === 'mixed') {
    typeRules.push(DEBUGGING_PROMPT_RULES);
  }

  const countInstructions =
    config.questionType === 'mixed'
      ? `Generate exactly ${config.questionCount} questions total: ${config.typeDistribution.mcq} MCQ(s) and ${config.typeDistribution.debugging} debugging question(s).`
      : `Generate exactly ${config.questionCount} ${config.questionType} question(s).`;

  const difficultyInstructions =
    config.difficulty === 'mixed'
      ? `Use this exact difficulty distribution: ${diffPlan.easy} easy, ${diffPlan.medium} medium, ${diffPlan.hard} hard.`
      : `Set difficulty to "${config.difficulty}" for all questions.`;

  const languageLine =
    config.questionType === 'debugging' || config.questionType === 'mixed'
      ? `Programming Language for debugging questions: ${config.programmingLanguage}`
      : '';

  const formattedSections = formatSectionsForPrompt(sections);

  const userPrompt = [
    `Assessment Title: ${assessmentTitle}`,
    `Question Count & Type: ${countInstructions}`,
    `Difficulty Requirement: ${difficultyInstructions}`,
    `Target Audience: ${config.targetAudience}`,
    `Bloom's Taxonomy Target: ${bloomMeta.label} (${bloomMeta.level}) — ${bloomMeta.description}`,
    languageLine,
    '',
    ...typeRules,
    '',
    `<EDUCATOR_INSTRUCTIONS>`,
    `Subject: ${subject || 'General'}`,
    `Topic: ${topic || 'General'}`,
    `Learning Objectives: ${learningObjectives || 'None specified'}`,
    `Additional Instructions: ${config.additionalInstructions || 'None'}`,
    `</EDUCATOR_INSTRUCTIONS>`,
    '',
    `<SOURCE_CONTENT documentTitle="${(documentTitle || '').replace(/"/g, '')}">`,
    formattedSections,
    `</SOURCE_CONTENT>`
  ]
    .filter(Boolean)
    .join('\n');

  return {
    systemInstruction: GENERATOR_SYSTEM_PROMPT,
    userPrompt
  };
}

export function buildRepairPrompt({ originalPrompt, validationErrors, rawResponse }) {
  return [
    originalPrompt,
    '',
    'Your previous JSON output failed deterministic validation with the following errors:',
    ...validationErrors.map((e, i) => `${i + 1}. ${e}`),
    '',
    'Previous invalid output excerpt:',
    typeof rawResponse === 'string' ? rawResponse.slice(0, 2000) : '',
    '',
    'Fix all listed errors and return ONLY the corrected valid JSON object matching the required schema. Ensure every sourceEvidence quote appears verbatim in the corresponding sectionId.'
  ].join('\n');
}
