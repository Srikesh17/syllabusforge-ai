import { z } from 'zod';
import { ISSUE_CATEGORIES } from '../config/auditPolicy.js';

const dimensionValueSchema = z.number().min(0).max(100).nullable();

export const auditIssueItemSchema = z.object({
  category: z.enum(ISSUE_CATEGORIES),
  severity: z.enum(['critical', 'major', 'minor']),
  field: z.string().trim().max(100).optional().default('general'),
  description: z.string().trim().min(5).max(1000),
  suggestedFix: z.string().trim().max(1000).optional().default(''),
  sourceEvidence: z
    .array(
      z.object({
        sectionId: z.string().trim().min(1),
        quote: z.string().trim().min(5)
      })
    )
    .optional()
    .default([])
});

export const auditResponseSchema = z.object({
  schemaVersion: z.string().default('1.0'),
  assessment: z.enum(['assessed', 'inconclusive']),
  dimensions: z.object({
    factualCorrectness: dimensionValueSchema,
    answerConsistency: dimensionValueSchema,
    sourceGrounding: dimensionValueSchema,
    clarity: dimensionValueSchema,
    questionTypeQuality: dimensionValueSchema,
    bloomAlignment: dimensionValueSchema,
    difficultyAlignment: dimensionValueSchema,
    explanationQuality: dimensionValueSchema
  }),
  answerAssessment: z
    .object({
      status: z.enum(['correct', 'incorrect', 'ambiguous', 'unverifiable']),
      suggestedCorrectOptionId: z.enum(['A', 'B', 'C', 'D']).nullable().optional(),
      explanation: z.string().trim().max(1500).optional().default('')
    })
    .optional(),
  issues: z.array(auditIssueItemSchema).max(20).default([]),
  suggestedDifficulty: z.enum(['easy', 'medium', 'hard']).nullable().optional(),
  suggestedBloomLevel: z
    .enum(['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'])
    .nullable()
    .optional(),
  summary: z.string().trim().min(5).max(1000),
  uncertainties: z.array(z.string().trim().max(500)).max(10).default([])
});

export const GEMINI_AUDIT_JSON_SCHEMA = {
  type: 'object',
  properties: {
    schemaVersion: { type: 'string' },
    assessment: { type: 'string', enum: ['assessed', 'inconclusive'] },
    dimensions: {
      type: 'object',
      properties: {
        factualCorrectness: { type: 'number', nullable: true },
        answerConsistency: { type: 'number', nullable: true },
        sourceGrounding: { type: 'number', nullable: true },
        clarity: { type: 'number', nullable: true },
        questionTypeQuality: { type: 'number', nullable: true },
        bloomAlignment: { type: 'number', nullable: true },
        difficultyAlignment: { type: 'number', nullable: true },
        explanationQuality: { type: 'number', nullable: true }
      },
      required: [
        'factualCorrectness',
        'answerConsistency',
        'sourceGrounding',
        'clarity',
        'questionTypeQuality',
        'bloomAlignment',
        'difficultyAlignment',
        'explanationQuality'
      ]
    },
    answerAssessment: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['correct', 'incorrect', 'ambiguous', 'unverifiable'] },
        suggestedCorrectOptionId: { type: 'string', enum: ['A', 'B', 'C', 'D'], nullable: true },
        explanation: { type: 'string' }
      },
      required: ['status']
    },
    issues: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          category: { type: 'string', enum: ISSUE_CATEGORIES },
          severity: { type: 'string', enum: ['critical', 'major', 'minor'] },
          field: { type: 'string' },
          description: { type: 'string' },
          suggestedFix: { type: 'string' },
          sourceEvidence: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                sectionId: { type: 'string' },
                quote: { type: 'string' }
              },
              required: ['sectionId', 'quote']
            }
          }
        },
        required: ['category', 'severity', 'description']
      }
    },
    suggestedDifficulty: { type: 'string', enum: ['easy', 'medium', 'hard'], nullable: true },
    suggestedBloomLevel: {
      type: 'string',
      enum: ['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create'],
      nullable: true
    },
    summary: { type: 'string' },
    uncertainties: {
      type: 'array',
      items: { type: 'string' }
    }
  },
  required: ['schemaVersion', 'assessment', 'dimensions', 'issues', 'summary', 'uncertainties']
};
