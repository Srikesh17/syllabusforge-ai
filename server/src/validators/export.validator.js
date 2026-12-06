import { z } from 'zod';

export const createExportSchema = z.object({
  format: z.enum(['pdf', 'csv', 'json']),
  variant: z.enum(['student', 'educator'])
});

export const listExportsQuerySchema = z.object({
  format: z.enum(['all', 'pdf', 'csv', 'json']).optional().default('all'),
  variant: z.enum(['all', 'student', 'educator']).optional().default('all'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20)
});
