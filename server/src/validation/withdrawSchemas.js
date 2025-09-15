import { z } from 'zod';
import { parseBody } from './helpers.js';

export const createWithdrawSchema = z.object({
  amount: z.coerce.number().int('amount must be an integer').positive('amount must be > 0'),
});

export const updateWithdrawStatusSchema = z.object({
  status: z.enum(['approved', 'rejected'], {
    errorMap: () => ({ message: "status must be 'approved' or 'rejected'" }),
  }),
});

export { parseBody, z };
