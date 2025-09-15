import { z } from 'zod';
import { parseBody } from './helpers.js';

export const createInvestmentSchema = z.object({
  productId: z.coerce.number().int('productId must be an integer').positive('productId must be > 0'),
  amount: z.coerce.number().int('amount must be an integer').positive('amount must be > 0'),
});

export { parseBody };
