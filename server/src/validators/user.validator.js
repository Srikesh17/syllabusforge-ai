import { z } from 'zod';

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(120).optional(),
  organization: z.string().trim().max(150).optional().nullable(),
  designation: z.string().trim().max(100).optional().nullable(),
  specialization: z.string().trim().max(100).optional().nullable(),
  bio: z.string().trim().max(2000).optional().nullable(),
  timezone: z.string().trim().max(100).optional()
});
