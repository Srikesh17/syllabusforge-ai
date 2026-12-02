import { z } from 'zod';
import { sourceEvidenceSchema } from './mcq.validator.js';

export const debuggingQuestionSchema = z.object({
  type: z.literal('debugging'),
  question: z.string().trim().min(10, 'Question statement is too short'),
  language: z.enum(['python', 'javascript', 'sql']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  bloomLevel: z.enum(['remember', 'understand', 'apply', 'analyze', 'evaluate', 'create']),
  topic: z.string().trim().min(1).max(150),
  tags: z.array(z.string().trim().min(1).max(40)).min(1).max(10),
  buggyCode: z.string().trim().min(5, 'buggyCode must not be empty'),
  expectedBehavior: z.string().trim().min(5, 'expectedBehavior must not be empty'),
  bugDescription: z.string().trim().min(5, 'bugDescription must not be empty'),
  correctedCode: z.string().trim().min(5, 'correctedCode must not be empty'),
  explanation: z.string().trim().min(10, 'Explanation must not be empty'),
  sourceEvidence: z.array(sourceEvidenceSchema).min(1, 'At least one source evidence item is required')
});
