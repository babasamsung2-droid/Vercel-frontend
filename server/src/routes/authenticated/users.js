import { Router } from 'express';
import { getDb } from '../../db.js';

const router = Router();

// GET /api/users/me
router.get('/me', async (req, res) => {
  try {
    const db = await getDb();
    const user = await db.get(
      `SELECT id, email, name, balance, isAdmin, refCode, referredBy, referralCount, referEarnTotal, signupBonusApplied, createdAt, updatedAt
         FROM users
        WHERE id = ?`,
      req.user.id
    );
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (err) {
    console.error('GET /users/me error:', err);
    res.status(500).json({ error: 'Internal error' });
  }
});

export default router;
