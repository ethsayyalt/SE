import { z } from 'zod';

export const USERNAME_REGEX = /^[a-zA-Z0-9_.-]+$/;

export const usernameSchema = z
  .string()
  .trim()
  .min(3, 'Username must be at least 3 characters.')
  .max(30, 'Username must be at most 30 characters.')
  .regex(
    USERNAME_REGEX,
    'Username may only contain letters, numbers, underscores, dots, and hyphens.',
  );

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .max(128, 'Password must be at most 128 characters.');

export const registerSchema = z
  .object({
    username: usernameSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  username: z.string().trim().min(1, 'Username is required.').max(64),
  password: z.string().min(1, 'Password is required.').max(128),
});

export const themeSchema = z.object({
  theme: z.enum(['light', 'dark']),
});

export const schoolQuerySchema = z.object({
  search: z.string().trim().max(120).optional().default(''),
  educationLevel: z.enum(['all', 'shs', 'college']).optional().default('all'),
  schoolType: z.enum(['all', 'public', 'private']).optional().default('all'),
  region: z.string().trim().max(120).optional().default(''),
  province: z.string().trim().max(120).optional().default(''),
  city: z.string().trim().max(120).optional().default(''),
  strand: z.string().trim().max(80).optional().default(''),
  program: z.string().trim().max(120).optional().default(''),
  tuitionAvailability: z
    .enum(['all', 'has_records', 'exact', 'estimated', 'free'])
    .optional()
    .default('all'),
});

export const positiveIdSchema = z.coerce.number().int().positive();

export const noteUpsertSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Note content cannot be empty.')
    .max(5000, 'Note must be 5,000 characters or fewer.'),
});

export const prosConsRequestSchema = z.object({
  refresh: z.boolean().optional().default(false),
});

export const compareSchoolsSchema = z
  .object({
    schoolAId: z.coerce.number().int().positive('Please select the first school.'),
    schoolBId: z.coerce.number().int().positive('Please select the second school.'),
    focus: z
      .string()
      .trim()
      .max(300, 'Comparison focus must be 300 characters or fewer.')
      .optional()
      .default(''),
  })
  .refine((data) => data.schoolAId !== data.schoolBId, {
    message: 'Please choose two different schools to compare.',
    path: ['schoolBId'],
  });

export function formatZodError(error: z.ZodError): string {
  const firstIssue = error.issues[0];
  return firstIssue?.message || 'Invalid input provided.';
}
