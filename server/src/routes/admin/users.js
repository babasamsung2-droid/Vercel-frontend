import { Router } from 'express';
import { getDb } from '../../db.js';

const router = Router();

// GET /api/admin/users -> list of users and balances and ref stats
router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      `SELECT id, email, name, balance, isAdmin, refCode, referredBy, referralCount, referEarnTotal, signupBonusApplied, createdAt, updatedAt
         FROM users
        ORDER BY id DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('GET /admin/users error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

export default router;
