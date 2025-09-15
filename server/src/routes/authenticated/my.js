import { Router } from 'express';
import { getDb } from '../../db.js';

const router = Router();

// GET /api/my/investments -> [{ id, productId, productName, amount, createdAt }]
router.get('/investments', async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      `SELECT i.id, i.productId, p.name AS productName, i.amount, i.createdAt
         FROM investments i
         JOIN products p ON p.id = i.productId
        WHERE i.userId = ?
        ORDER BY i.id DESC`,
      req.user.id
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /my/investments error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

// GET /api/my/withdraws -> [{ id, amount, status, createdAt, updatedAt }]
router.get('/withdraws', async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      `SELECT id, amount, status, createdAt, updatedAt
         FROM withdraw_requests
        WHERE userId = ?
        ORDER BY id DESC`,
      req.user.id
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /my/withdraws error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

export default router;
