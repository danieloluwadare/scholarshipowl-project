import { z } from 'zod';

const educationLevels = ['HIGH_SCHOOL', 'ASSOCIATES', 'BACHELORS', 'MASTERS'] as const;
const targetTerms = ['FALL_2026', 'SPRING_2027', 'FALL_2027', 'SPRING_2028'] as const;
const degreeTypes = ['BACHELORS', 'MASTERS', 'PHD'] as const;
const checklistStatuses = ['PENDING', 'IN_PROGRESS', 'COMPLETE'] as const;

export const profileCreateSchema = z.object({
  name: z.string().min(1, 'Name is required').max(120),
  email: z.string().email('Valid email is required'),
  educationLevel: z.enum(educationLevels),
  gpa: z
    .number()
    .min(0)
    .max(4.5)
    .nullable()
    .optional(),
  testScores: z.record(z.string(), z.number()).nullable().optional(),
  targetTerm: z.enum(targetTerms),
});

export const profileUpdateSchema = profileCreateSchema.partial();

export const programListQuerySchema = z.object({
  degreeType: z.enum(degreeTypes).optional(),
  q: z.string().trim().min(1).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});

export const checklistItemPatchSchema = z
  .object({
    status: z.enum(checklistStatuses).optional(),
    notes: z.string().max(2000).nullable().optional(),
  })
  .refine((v) => v.status !== undefined || v.notes !== undefined, {
    message: 'At least one of status or notes must be provided',
  });

export type ProfileCreateInput = z.infer<typeof profileCreateSchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type ProgramListQuery = z.infer<typeof programListQuerySchema>;
export type ChecklistItemPatchInput = z.infer<typeof checklistItemPatchSchema>;
