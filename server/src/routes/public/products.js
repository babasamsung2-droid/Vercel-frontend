import { Router } from 'express';
import { getDb } from '../../db.js';

const router = Router();

// GET /api/products -> public list (available=1)
router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      `SELECT id, name, description, price, available
         FROM products
        WHERE available = 1
        ORDER BY id DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Internal error' });
  }
});

export default router;
