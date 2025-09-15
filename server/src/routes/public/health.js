import { Router } from 'express';

const router = Router();

// GET /api/health -> { ok: true, ts }
router.get('/', (req, res) => {
  res.json({ ok: true, ts: new Date().toISOString() });
});

export default router;
