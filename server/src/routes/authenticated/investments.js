import { Router } from 'express';
import { getDb } from '../../db.js';
import { createInvestmentSchema, parseBody } from '../../validation/investmentSchemas.js';

const router = Router();

// POST /api/investments { productId, amount } -> { success: true }
router.post('/', async (req, res) => {
  try {
    const parsed = parseBody(createInvestmentSchema, req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error, details: parsed.details });
    }
    const { productId, amount } = parsed.data;

    const db = await getDb();

    const product = await db.get(
      `SELECT id, name, available FROM products WHERE id = ?`,
      productId
    );
    if (!product || product.available !== 1) {
      return res.status(400).json({ error: 'Product not available' });
    }

    await db.run(
      `INSERT INTO investments (userId, productId, amount) VALUES (?, ?, ?)`,
      req.user.id,
      productId,
      amount
    );

    return res.json({ success: true });
  } catch (err) {
    console.error('POST /investments error:', err);
    return res.status(500).json({ error: 'Internal error' });
  }
});

export default router;
