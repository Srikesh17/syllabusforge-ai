import { z } from 'zod';

export const selectActiveRevisionSchema = z.object({
  revisionId: z.string().uuid('Valid revisionId UUID is required'),
  expectedActiveRevisionId: z.string().uuid().nullable().optional()
});
