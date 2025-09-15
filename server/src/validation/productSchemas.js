import { z } from 'zod';
import { parseBody } from './helpers.js';

export const createProductSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  description: z.string().max(1000).optional().or(z.literal('').transform(() => undefined)),
  price: z.coerce.number().int('Price must be an integer').nonnegative('Price must be >= 0'),
  available: z.boolean().optional(),
});

export const updateProductSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().max(1000).optional().or(z.literal('').transform(() => undefined)),
  price: z.coerce.number().int().nonnegative().optional(),
  available: z.boolean().optional(),
}).refine(data => Object.keys(data).length > 0, {
  message: 'At least one field must be provided',
});

export { parseBody };
