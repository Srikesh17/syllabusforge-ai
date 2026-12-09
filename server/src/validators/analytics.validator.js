import { z } from 'zod';

export const analyticsQuerySchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  rangeDays: z.coerce.number().int().min(1).max(366).optional(),
  timezone: z.string().trim().max(80).optional().default('UTC'),
  documentId: z.string().uuid().optional(),
  questionType: z.enum(['all', 'mcq', 'debugging']).optional().default('all'),
  difficulty: z.enum(['all', 'easy', 'medium', 'hard']).optional().default('all'),
  bloomLevel: z.enum(['all', 'remember', 'understand', 'apply', 'analyze', 'evaluate', 'create']).optional().default('all')
});

export const analyticsExportQuerySchema = analyticsQuerySchema.extend({
  format: z.enum(['csv', 'json']).optional().default('json')
});
