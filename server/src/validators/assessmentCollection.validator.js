import { z } from 'zod';

export const createAssessmentSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(255),
  description: z.string().trim().max(2000).optional().default(''),
  subject: z.string().trim().max(150).optional().default(''),
  targetAudience: z.string().trim().max(150).optional().default(''),
  instructions: z.string().trim().max(4000).optional().default('')
});

export const updateAssessmentSchema = z.object({
  title: z.string().trim().min(3).max(255).optional(),
  description: z.string().trim().max(2000).optional(),
  subject: z.string().trim().max(150).optional(),
  targetAudience: z.string().trim().max(150).optional(),
  instructions: z.string().trim().max(4000).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional()
});

export const updateAssessmentItemsSchema = z.object({
  items: z.array(
    z.object({
      questionId: z.string().uuid(),
      marks: z.coerce.number().min(0).max(1000).default(1)
    })
  ).max(100)
});

export const previewVariantQuerySchema = z.object({
  variant: z.enum(['student', 'educator']).optional().default('student')
});
