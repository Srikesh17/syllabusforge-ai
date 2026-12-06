import { z } from 'zod';

export const regenerateQuestionSchema = z.object({
  revisionId: z.string().uuid('Valid revisionId UUID is required'),
  auditReportId: z.string().uuid('Valid auditReportId UUID is required'),
  requestId: z.string().uuid('Valid requestId UUID is required')
});
