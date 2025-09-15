export const SIGNUP_BONUS = Number.parseInt(process.env.SIGNUP_BONUS || '100', 10);
export const REFERRER_EARN = Number.parseInt(process.env.REFERRER_EARN || '150', 10);

// CORS origins for development; restrict in production as needed
export const DEV_ORIGINS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

// JWT
export const JWT_EXPIRES_IN = '7d';

// Bcrypt salt rounds (configurable via env)
export const BCRYPT_SALT_ROUNDS = Number.parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10);
