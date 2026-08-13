import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email().toLowerCase(),
  password: z.string().min(6),
  role: z.enum(['USER', 'ADMIN']).default('USER')
});

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().toLowerCase().optional(),
  password: z.string().min(6).optional()
});
