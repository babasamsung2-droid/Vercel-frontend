import { Router } from 'express';
import { getDb } from '../../db.js';
import { createWithdrawSchema, parseBody } from '../../validation/withdrawSchemas.js';

const router = Router();

// POST /api/withdraws { amount } -> { success: true }
router.post('/', async (req, res) => {
  try {
    const parsed = parseBody(createWithdrawSchema, req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error, details: parsed.details });
    }
    const { amount } = parsed.data;

    const db = await getDb();
    await db.run(
      `INSERT INTO withdraw_requests (userId, amount, status)
       VALUES (?, ?, 'pending')`,
      req.user.id,
      amount
    );

    return res.json({ success: true });
  } catch (err) {
    console.error('POST /withdraws error:', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

export default router;
