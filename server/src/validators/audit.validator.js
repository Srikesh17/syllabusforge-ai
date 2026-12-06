import { z } from 'zod';
import { ISSUE_CATEGORIES } from '../config/auditPolicy.js';

export const startQuestionAuditSchema = z.object({
  revisionId: z.string().uuid('Valid revisionId UUID is required').optional(),
  requestId: z.string().uuid('Valid requestId UUID is required')
});

export const startBatchAuditSchema = z.object({
  requestId: z.string().uuid('Valid requestId UUID is required')
});

export const auditWorkspaceQuerySchema = z.object({
  search: z.string().trim().optional(),
  questionType: z.enum(['mcq', 'debugging', 'all']).optional().default('all'),
  qualityOutcome: z.enum(['passed', 'needs_revision', 'critical_issues', 'inconclusive', 'not_audited', 'failed', 'all']).optional().default('all'),
  severity: z.enum(['critical', 'major', 'minor', 'all']).optional().default('all'),
  category: z.enum([...ISSUE_CATEGORIES, 'all']).optional().default('all'),
  difficulty: z.enum(['easy', 'medium', 'hard', 'all']).optional().default('all'),
  bloomLevel: z.enum(['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create', 'all']).optional().default('all'),
  batchId: z.string().uuid().optional(),
  minScore: z.coerce.number().min(0).max(100).optional(),
  maxScore: z.coerce.number().min(0).max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  sort: z.enum(['created_desc', 'created_asc', 'score_asc', 'score_desc']).default('created_desc')
});

export const questionAuditsQuerySchema = z.object({
  revisionId: z.string().uuid().optional(),
  qualityOutcome: z.enum(['passed', 'needs_revision', 'critical_issues', 'inconclusive', 'all']).optional().default('all'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10)
});
