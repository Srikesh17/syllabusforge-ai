import { z } from 'zod';
import { mcqQuestionSchema } from './mcq.validator.js';
import { debuggingQuestionSchema } from './debugging.validator.js';

export const generatedQuestionSchema = z.union([
  mcqQuestionSchema,
  debuggingQuestionSchema
]);

export const assessmentOutputSchema = z.object({
  status: z.enum(['success', 'insufficient_source']),
  assessmentTitle: z.string().trim().min(1).max(200),
  questions: z.array(generatedQuestionSchema),
  warnings: z.array(z.string()).default([])
});

export const GEMINI_ASSESSMENT_JSON_SCHEMA = {
  type: 'object',
  properties: {
    status: {
      type: 'string',
      enum: ['success', 'insufficient_source']
    },
    assessmentTitle: {
      type: 'string'
    },
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          type: { type: 'string', enum: ['mcq', 'debugging'] },
          question: { type: 'string' },
          difficulty: { type: 'string', enum: ['easy', 'medium', 'hard'] },
          bloomLevel: {
            type: 'string',
            enum: ['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create']
          },
          topic: { type: 'string' },
          tags: { type: 'array', items: { type: 'string' } },
          options: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
                text: { type: 'string' }
              },
              required: ['id', 'text']
            }
          },
          correctOptionId: { type: 'string', enum: ['A', 'B', 'C', 'D'] },
          language: { type: 'string', enum: ['python', 'javascript', 'sql'] },
          buggyCode: { type: 'string' },
          expectedBehavior: { type: 'string' },
          bugDescription: { type: 'string' },
          correctedCode: { type: 'string' },
          explanation: { type: 'string' },
          sourceEvidence: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                quote: { type: 'string' },
                sectionId: { type: 'string' }
              },
              required: ['quote', 'sectionId']
            }
          }
        },
        required: [
          'type',
          'question',
          'difficulty',
          'bloomLevel',
          'topic',
          'tags',
          'explanation',
          'sourceEvidence'
        ]
      }
    },
    warnings: {
      type: 'array',
      items: { type: 'string' }
    }
  },
  required: ['status', 'assessmentTitle', 'questions', 'warnings']
};
