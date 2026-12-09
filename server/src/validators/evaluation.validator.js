import { z } from 'zod';

export const createEvaluationRunSchema = z.object({
  datasetId: z.string().uuid(),
  mode: z.enum(['generator_only', 'generator_critic', 'paired_comparison', 'critic_benchmark']),
  generatorPromptVersionId: z.string().uuid().optional(),
  criticPromptVersionId: z.string().uuid().optional(),
  caseLimit: z.coerce.number().int().min(1).max(40).optional().default(20),
  requestId: z.string().min(8).max(255)
});

export const compareRunsQuerySchema = z.object({
  runA: z.string().uuid(),
  runB: z.string().uuid()
});
