import { z } from 'zod';
import { env } from '../config/env.js';
import { isBloomCompatibleWithType } from '../prompts/bloomTaxonomy.js';

export const createGenerationSchema = z.object({
  documentId: z.string().uuid('Valid documentId UUID is required'),
  requestId: z.string().uuid('Valid requestId UUID is required'),
  assessmentTitle: z.string().trim().min(1, 'Assessment title is required').max(200),
  questionType: z.enum(['mcq', 'debugging', 'mixed']),
  questionCount: z.coerce.number().int().min(1).max(env.GENERATOR_MAX_QUESTIONS),
  typeDistribution: z
    .object({
      mcq: z.coerce.number().int().min(0),
      debugging: z.coerce.number().int().min(0)
    })
    .optional(),
  difficulty: z.enum(['easy', 'medium', 'hard', 'mixed']),
  bloomLevel: z.enum(['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create']),
  targetAudience: z.enum(['beginner', 'intermediate', 'advanced']).default('intermediate'),
  programmingLanguage: z.enum(['python', 'javascript', 'sql']).optional().nullable(),
  additionalInstructions: z.string().trim().max(1000).optional().default('')
}).superRefine((data, ctx) => {
  if (data.questionType === 'mixed') {
    if (!data.typeDistribution) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'typeDistribution is required when questionType is mixed',
        path: ['typeDistribution']
      });
    } else if (data.typeDistribution.mcq + data.typeDistribution.debugging !== data.questionCount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Sum of mcq and debugging counts must equal questionCount',
        path: ['typeDistribution']
      });
    }
  }

  if ((data.questionType === 'debugging' || (data.questionType === 'mixed' && data.typeDistribution?.debugging > 0)) && !data.programmingLanguage) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'programmingLanguage is required for debugging questions',
      path: ['programmingLanguage']
    });
  }

  if (!isBloomCompatibleWithType(data.bloomLevel, data.questionType)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Create-level assessments require debugging or mixed question types',
      path: ['bloomLevel']
    });
  }
});

export const generationQuerySchema = z.object({
  search: z.string().trim().optional(),
  status: z.enum(['pending', 'processing', 'completed', 'failed', 'insufficient_source', 'all']).optional().default('all'),
  documentId: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  sort: z.enum(['created_desc', 'created_asc']).default('created_desc')
});

export const questionQuerySchema = z.object({
  search: z.string().trim().optional(),
  questionType: z.enum(['mcq', 'debugging', 'all']).optional().default('all'),
  difficulty: z.enum(['easy', 'medium', 'hard', 'all']).optional().default('all'),
  bloomLevel: z.enum(['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create', 'all']).optional().default('all'),
  topic: z.string().trim().optional(),
  batchId: z.string().uuid().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  sort: z.enum(['created_desc', 'created_asc', 'difficulty_asc', 'difficulty_desc']).default('created_desc')
});
