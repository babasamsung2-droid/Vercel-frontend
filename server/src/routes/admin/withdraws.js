import { Router } from 'express';
import { getDb } from '../../db.js';
import { updateWithdrawStatusSchema, parseBody } from '../../validation/withdrawSchemas.js';

const router = Router();

// GET /api/admin/withdraws -> list with userEmail
router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      `SELECT w.id,
              w.userId,
              u.email AS userEmail,
              w.amount,
              w.status,
              w.createdAt,
              w.updatedAt
         FROM withdraw_requests w
         JOIN users u ON u.id = w.userId
        ORDER BY w.id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /admin/withdraws error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

// PATCH /api/admin/withdraws/:id { status } -> { success: true }
router.patch('/:id', async (req, res) => {
  try {
    const parsed = parseBody(updateWithdrawStatusSchema, req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error, details: parsed.details });
    }
    const { status } = parsed.data;

    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Invalid id' });
    }

    const db = await getDb();
    const row = await db.get(`SELECT id, status FROM withdraw_requests WHERE id = ?`, id);
    if (!row) {
      return res.status(404).json({ error: 'Withdraw request not found' });
    }
    if (row.status !== 'pending') {
      return res.status(400).json({ error: 'Only pending requests can be updated' });
    }

    await db.run(
      `UPDATE withdraw_requests SET status = ?, updatedAt = datetime('now') WHERE id = ?`,
      status,
      id
    );

    return res.json({ success: true });
  } catch (err) {
    console.error('PATCH /admin/withdraws/:id error:', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

export default router;
