import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Valid email is required').max(200),
  password: z.string().min(4, 'Password must be at least 4 characters').max(200),
  referralCode: z.string().trim().min(1).max(20).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Valid email is required').max(200),
  password: z.string().min(1, 'Password is required').max(200),
});

 // Re-export shared parser helper to keep a single source of truth
export { parseBody } from './helpers.js';
