import { z } from 'zod';

export const createBenchmarkSchema = z.object({
  benchmarkGroupId: z.string().uuid().optional(),
  workflowType: z.enum(['manual', 'ai_assisted']),
  sourceSnapshotId: z.string().uuid().optional(),
  taskConfiguration: z.record(z.any()).optional().default({}),
  requestedQuestionCount: z.coerce.number().int().min(1).max(100),
  measurementMethod: z.enum(['instrumented', 'self_reported']).optional().default('instrumented')
});

export const finishBenchmarkSchema = z.object({
  approvedQuestionCount: z.coerce.number().int().min(0).max(100),
  activeDurationSeconds: z.coerce.number().int().min(1).max(86400),
  elapsedDurationSeconds: z.coerce.number().int().min(1).max(86400).optional(),
  qualityEvaluation: z.record(z.any()).optional().default({})
});
