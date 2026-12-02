import { z } from 'zod';

export const sourceEvidenceSchema = z.object({
  quote: z.string().trim().min(5, 'Source evidence quote must not be empty'),
  sectionId: z.string().trim().min(1, 'sectionId is required')
});

export const mcqOptionSchema = z.object({
  id: z.enum(['A', 'B', 'C', 'D']),
  text: z.string().trim().min(1, 'Option text cannot be empty')
});

export const mcqQuestionSchema = z.object({
  type: z.literal('mcq'),
  question: z.string().trim().min(10, 'Question statement is too short'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  bloomLevel: z.enum(['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create']),
  topic: z.string().trim().min(1).max(150),
  tags: z.array(z.string().trim().min(1).max(40)).min(1).max(10),
  options: z.array(mcqOptionSchema).length(4, 'MCQ must have exactly 4 options'),
  correctOptionId: z.enum(['A', 'B', 'C', 'D']),
  explanation: z.string().trim().min(10, 'Explanation must not be empty'),
  sourceEvidence: z.array(sourceEvidenceSchema).min(1, 'At least one source evidence item is required')
}).superRefine((q, ctx) => {
  const ids = new Set(q.options.map((o) => o.id));
  if (ids.size !== 4) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Option IDs must be unique A, B, C, D',
      path: ['options']
    });
  }
  const normalizedTexts = new Set(q.options.map((o) => o.text.trim().toLowerCase()));
  if (normalizedTexts.size !== 4) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'All four MCQ options must have distinct text',
      path: ['options']
    });
  }
  if (!ids.has(q.correctOptionId)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'correctOptionId must match one of the provided options',
      path: ['correctOptionId']
    });
  }
});
