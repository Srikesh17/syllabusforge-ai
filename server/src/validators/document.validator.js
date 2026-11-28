import { z } from 'zod';
import { env } from '../config/env.js';

export const createDocumentSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  subject: z.string().trim().max(120).optional().default(''),
  topic: z.string().trim().max(150).optional().default(''),
  content: z.string().max(env.DOCUMENT_MAX_CONTENT_LENGTH).optional().default(''),
  learningObjectives: z.string().max(5000).optional().default(''),
  tags: z.array(z.string().trim().max(40)).max(10).optional().default([]),
  status: z.enum(['draft', 'ready']).optional().default('draft')
}).refine(
  (data) => {
    if (data.status === 'ready') {
      return data.content && data.content.trim().length > 0;
    }
    return true;
  },
  {
    message: 'Document must contain non-empty content before being marked ready',
    path: ['content']
  }
);

export const updateDocumentSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  subject: z.string().trim().max(120).optional(),
  topic: z.string().trim().max(150).optional(),
  content: z.string().max(env.DOCUMENT_MAX_CONTENT_LENGTH).optional(),
  learningObjectives: z.string().max(5000).optional(),
  tags: z.array(z.string().trim().max(40)).max(10).optional(),
  status: z.enum(['draft', 'ready', 'archived']).optional(),
  version: z.number().int().positive('Document version is required for concurrency control')
}).refine(
  (data) => {
    if (data.status === 'ready' && data.content !== undefined) {
      return data.content.trim().length > 0;
    }
    return true;
  },
  {
    message: 'Document must contain non-empty content before being marked ready',
    path: ['content']
  }
);

export const documentQuerySchema = z.object({
  search: z.string().trim().optional(),
  subject: z.string().trim().optional(),
  topic: z.string().trim().optional(),
  status: z.enum(['draft', 'ready', 'archived', 'all']).optional().default('all'),
  tag: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
  sort: z.enum(['updated_desc', 'updated_asc', 'created_desc', 'created_asc', 'title_asc', 'title_desc']).default('updated_desc')
});
