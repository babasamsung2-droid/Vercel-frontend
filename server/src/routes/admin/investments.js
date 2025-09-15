import { Router } from 'express';
import { getDb } from '../../db.js';

const router = Router();

// GET /api/admin/investments -> all investments with user email and product name
router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      `SELECT i.id,
              i.userId,
              u.email AS userEmail,
              i.productId,
              p.name  AS productName,
              i.amount,
              i.createdAt
         FROM investments i
         JOIN users u    ON u.id = i.userId
         JOIN products p ON p.id = i.productId
        ORDER BY i.id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /admin/investments error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

export default router;
