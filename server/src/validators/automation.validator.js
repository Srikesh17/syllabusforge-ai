import { z } from 'zod';

export const createAutomationSchema = z.object({
  name: z.string().trim().min(3).max(255),
  workflowType: z.enum(['document_to_review', 'scheduled_generation', 'weekly_report']).default('document_to_review'),
  sourceDocumentId: z.string().uuid().optional(),
  sourceSnapshotPolicy: z.enum(['latest_at_run', 'pinned_version']).optional().default('latest_at_run'),
  generationConfiguration: z.object({
    questionType: z.enum(['mcq', 'debugging', 'mixed']).optional().default('mcq'),
    questionCount: z.coerce.number().int().min(1).max(20).optional().default(5),
    difficulty: z.enum(['easy', 'medium', 'hard', 'mixed']).optional().default('medium'),
    bloomLevel: z.enum(['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create']).optional().default('understand'),
    maxRegenerationAttempts: z.coerce.number().int().min(0).max(2).optional().default(1)
  }).optional().default({}),
  scheduleConfiguration: z.object({
    frequency: z.enum(['manual', 'daily', 'weekly', 'weekdays']).optional().default('manual'),
    hour: z.coerce.number().int().min(0).max(23).optional().default(9),
    minute: z.coerce.number().int().min(0).max(59).optional().default(0),
    weekdays: z.array(z.coerce.number().int().min(0).max(6)).optional().default([])
  }).optional().default({}),
  timezone: z.string().trim().min(1).max(80).optional().default('UTC')
});

export const updateAutomationSchema = createAutomationSchema.partial();

export const triggerAutomationSchema = z.object({
  requestId: z.string().min(8).max(255).optional()
});
