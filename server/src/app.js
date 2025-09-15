import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { migrate, seed } from './db.js';
import { DEV_ORIGINS } from './config/constants.js';

// Routers (to be created)
import healthRouter from './routes/public/health.js';
import authRouter from './routes/public/auth.js';
import publicProductsRouter from './routes/public/products.js';

import meRouter from './routes/authenticated/users.js';
import investmentsRouter from './routes/authenticated/investments.js';
import withdrawsRouter from './routes/authenticated/withdraws.js';
import myRouter from './routes/authenticated/my.js';

import adminUsersRouter from './routes/admin/users.js';
import adminInvestmentsRouter from './routes/admin/investments.js';
import adminWithdrawsRouter from './routes/admin/withdraws.js';
import adminProductsRouter from './routes/admin/products.js';
import { authRequired, adminRequired } from './middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS
const isDev = process.env.NODE_ENV !== 'production';
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (isDev && DEV_ORIGINS.includes(origin)) return callback(null, true);
      if (!isDev) {
        // In production, allow same-origin or set specific origins via env (OPTIONAL)
        const allowed = (process.env.CORS_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
        if (allowed.length === 0) return callback(null, true);
        if (allowed.includes(origin)) return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

// JSON
app.use(express.json());

// API routes
app.use('/api/health', healthRouter);
app.use('/api/auth', authRouter);
app.use('/api/products', publicProductsRouter);

app.use('/api/users', authRequired, meRouter);
app.use('/api/investments', authRequired, investmentsRouter);
app.use('/api/withdraws', authRequired, withdrawsRouter);
app.use('/api/my', authRequired, myRouter);

// Admin
app.use('/api/admin/users', authRequired, adminRequired, adminUsersRouter);
app.use('/api/admin/investments', authRequired, adminRequired, adminInvestmentsRouter);
app.use('/api/admin/withdraws', authRequired, adminRequired, adminWithdrawsRouter);
app.use('/api/admin/products', authRequired, adminRequired, adminProductsRouter);

// Not found handler for API
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Not Found' });
});

// Static serve (optional)
if (process.env.SERVE_STATIC === '1') {
  const distDir = path.resolve(process.cwd(), '..', 'client', 'dist');
  app.use(express.static(distDir));
  app.get('*', (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// Error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error('Error:', err);
  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';
  res.status(status).json({ error: message });
});

async function start() {
  const PORT = Number.parseInt(process.env.PORT || '4000', 10);

  try {
    // Fail fast if critical envs are missing
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      throw new Error('Server misconfigured: JWT_SECRET is not set. Define it in your environment variables.');
    }

    await migrate();
    await seed();
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

// Start only if executed directly
if (process.argv[1] && process.argv[1].endsWith('app.js')) {
  start();
}

export default app;
