import { z } from 'zod';
import { mcqOptionSchema, sourceEvidenceSchema } from './mcq.validator.js';

export const reviewQueueQuerySchema = z.object({
  status: z.enum(['all', 'pending_review', 'in_review', 'approved', 'rejected', 'changes_requested']).optional().default('all'),
  auditStatus: z.enum(['all', 'pending', 'running', 'completed', 'failed']).optional().default('all'),
  verdict: z.enum(['all', 'pass', 'needs_review', 'critical_issue']).optional().default('all'),
  questionType: z.enum(['all', 'mcq', 'debugging']).optional().default('all'),
  difficulty: z.enum(['all', 'easy', 'medium', 'hard']).optional().default('all'),
  search: z.string().trim().max(200).optional().default(''),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20)
});

const humanMcqEditSchema = z.object({
  questionType: z.literal('mcq'),
  questionText: z.string().trim().min(10, 'Question statement must be at least 10 characters'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  bloomLevel: z.enum(['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create']),
  topic: z.string().trim().min(1, 'Topic is required').max(150),
  tags: z.array(z.string().trim().min(1).max(40)).min(1, 'At least one tag is required').max(10),
  questionData: z.object({
    options: z.array(mcqOptionSchema).length(4, 'MCQ must have exactly 4 options'),
    correctOptionId: z.enum(['A', 'B', 'C', 'D'])
  }).superRefine((data, ctx) => {
    const ids = new Set(data.options.map((o) => o.id));
    if (ids.size !== 4) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Option IDs must be unique A, B, C, D', path: ['options'] });
    }
    const texts = new Set(data.options.map((o) => o.text.trim().toLowerCase()));
    if (texts.size !== 4) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'All four MCQ options must have distinct text', path: ['options'] });
    }
    if (!ids.has(data.correctOptionId)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'correctOptionId must match an option', path: ['correctOptionId'] });
    }
  }),
  explanation: z.string().trim().min(10, 'Explanation must be at least 10 characters'),
  sourceEvidence: z.array(sourceEvidenceSchema).min(1, 'At least one source evidence item is required')
});

const humanDebuggingEditSchema = z.object({
  questionType: z.literal('debugging'),
  questionText: z.string().trim().min(10, 'Question statement must be at least 10 characters'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  bloomLevel: z.enum(['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create']),
  topic: z.string().trim().min(1, 'Topic is required').max(150),
  tags: z.array(z.string().trim().min(1).max(40)).min(1, 'At least one tag is required').max(10),
  questionData: z.object({
    language: z.enum(['python', 'javascript', 'sql']),
    buggyCode: z.string().trim().min(5, 'buggyCode must not be empty'),
    expectedBehavior: z.string().trim().min(5, 'expectedBehavior must not be empty'),
    bugDescription: z.string().trim().min(5, 'bugDescription must not be empty'),
    correctedCode: z.string().trim().min(5, 'correctedCode must not be empty')
  }),
  explanation: z.string().trim().min(10, 'Explanation must be at least 10 characters'),
  sourceEvidence: z.array(sourceEvidenceSchema).min(1, 'At least one source evidence item is required')
});

export const commitHumanRevisionSchema = z.object({
  snapshot: z.union([humanMcqEditSchema, humanDebuggingEditSchema]),
  editReason: z.string().trim().min(3, 'Edit reason is required').max(500),
  baseRevisionId: z.string().uuid().optional()
});

export const saveReviewDraftSchema = z.object({
  baseRevisionId: z.string().uuid(),
  draftSnapshot: z.record(z.any()),
  editReason: z.string().trim().max(500).optional().default(''),
  expectedVersion: z.number().int().min(1).optional()
});

export const approveQuestionSchema = z.object({
  notes: z.string().trim().max(2000).optional().default(''),
  overrideNonCritical: z.boolean().optional().default(false)
});

export const rejectQuestionSchema = z.object({
  reason: z.string().trim().min(5, 'Rejection reason must be at least 5 characters').max(1000),
  notes: z.string().trim().max(2000).optional().default('')
});

export const requestChangesSchema = z.object({
  reason: z.string().trim().min(5, 'Change request reason must be at least 5 characters').max(1000),
  notes: z.string().trim().max(2000).optional().default('')
});

export const reopenReviewSchema = z.object({
  notes: z.string().trim().max(2000).optional().default('')
});

export const bulkReviewSchema = z.object({
  questionIds: z.array(z.string().uuid()).min(1).max(50),
  action: z.enum(['approve', 'reject', 'request_changes']),
  reason: z.string().trim().max(1000).optional().default(''),
  notes: z.string().trim().max(2000).optional().default(''),
  overrideNonCritical: z.boolean().optional().default(false)
}).superRefine((val, ctx) => {
  if ((val.action === 'reject' || val.action === 'request_changes') && (!val.reason || val.reason.trim().length < 5)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'A reason of at least 5 characters is required for reject or request_changes',
      path: ['reason']
    });
  }
});

export const updateIssueDispositionSchema = z.object({
  disposition: z.enum(['open', 'fixed_by_human', 'dismissed_with_reason', 'acknowledged']),
  reason: z.string().trim().max(500).optional().default('')
}).superRefine((val, ctx) => {
  if (val.disposition === 'dismissed_with_reason' && (!val.reason || val.reason.trim().length < 3)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Reason is required when dismissing an audit issue',
      path: ['reason']
    });
  }
});

export const reviewHeartbeatSchema = z.object({
  elapsedSeconds: z.number().int().min(0).max(300).optional().default(30)
});
