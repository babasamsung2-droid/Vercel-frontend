import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from '../../db.js';
import { generateRefCode } from '../../utils/generateRefCode.js';
import { SIGNUP_BONUS, REFERRER_EARN, JWT_EXPIRES_IN, BCRYPT_SALT_ROUNDS } from '../../config/constants.js';
import { registerSchema, loginSchema } from '../../validation/authSchemas.js';
import { parseBody } from '../../validation/helpers.js';

const router = Router();

// Helpers
async function findUserByEmail(db, email) {
  return db.get('SELECT * FROM users WHERE email = ?', email);
}
async function findUserByRefCode(db, refCode) {
  return db.get('SELECT * FROM users WHERE refCode = ?', refCode);
}
async function isRefCodeTaken(db, code) {
  const row = await db.get('SELECT id FROM users WHERE refCode = ?', code);
  return !!row;
}

async function generateUniqueRefCode(db) {
  let code = generateRefCode(8);
  // Ensure uniqueness
  // Try a few times; extremely unlikely to collide
  for (let i = 0; i < 5; i++) {
    if (!(await isRefCodeTaken(db, code))) return code;
    code = generateRefCode(8);
  }
  // Fallback: append random suffix
  while (await isRefCodeTaken(db, code)) {
    code = generateRefCode(8);
  }
  return code;
}

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const parsed = parseBody(registerSchema, req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error, details: parsed.details });
    }
    const { name, email, password, referralCode } = parsed.data;

    const db = await getDb();
    const existing = await findUserByEmail(db, email);
    if (existing) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Check if first user for admin assignment
    const { count: userCount } = await db.get('SELECT COUNT(*) as count FROM users');
    const isAdmin = userCount === 0 ? 1 : 0;

    // Validate referral code if provided
    let referrer = null;
    if (referralCode) {
      referrer = await findUserByRefCode(db, referralCode.trim());
      if (!referrer) {
        return res.status(400).json({ error: 'Invalid referral code' });
      }
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_SALT_ROUNDS);
    const refCode = await generateUniqueRefCode(db);

    // Apply signup bonus and referrer earnings in a transaction
    await db.exec('BEGIN');
    try {
      const now = new Date().toISOString();
      const signupBonusApplied = referralCode ? 1 : 0;
      const startingBalance = referralCode ? SIGNUP_BONUS : 0;
      const referredBy = referralCode ? referrer.email : null;

      const result = await db.run(
        `INSERT INTO users (email, name, passwordHash, balance, isAdmin, refCode, referredBy, referralCount, referEarnTotal, signupBonusApplied, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        email,
        name,
        passwordHash,
        startingBalance,
        isAdmin,
        refCode,
        referredBy,
        0,
        0,
        signupBonusApplied,
        now,
        now
      );

      if (referrer) {
        await db.run(
          `UPDATE users
             SET balance = balance + ?,
                 referralCount = referralCount + 1,
                 referEarnTotal = referEarnTotal + ?
           WHERE id = ?`,
          REFERRER_EARN,
          REFERRER_EARN,
          referrer.id
        );
      }

      await db.exec('COMMIT');
    } catch (txErr) {
      await db.exec('ROLLBACK');
      throw txErr;
    }

    return res.json({ success: true });
  } catch (err) {
    return res.status(500).json({ error: 'Internal error' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const parsed = parseBody(loginSchema, req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error, details: parsed.details });
    }
    const { email, password } = parsed.data;

    const db = await getDb();
    const user = await db.get('SELECT * FROM users WHERE email = ?', email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: 'Server misconfiguration (JWT_SECRET)' });
    }
    const token = jwt.sign(
      { id: user.id, email: user.email, isAdmin: !!user.isAdmin },
      secret,
      { algorithm: 'HS256', expiresIn: JWT_EXPIRES_IN }
    );
    return res.json({ token });
  } catch (err) {
    return res.status(500).json({ error: 'Internal error' });
  }
});

export default router;
