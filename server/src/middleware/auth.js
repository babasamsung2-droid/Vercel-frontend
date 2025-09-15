import jwt from 'jsonwebtoken';

function getAuthToken(req) {
  const auth = req.headers['authorization'] || req.headers['Authorization'];
  if (!auth || typeof auth !== 'string') return null;
  const parts = auth.split(' ');
  if (parts.length !== 2) return null;
  const [scheme, token] = parts;
  if (!/^Bearer$/i.test(scheme)) return null;
  return token;
}

export function authRequired(req, res, next) {
  try {
    const token = getAuthToken(req);
    if (!token) {
      return res.status(401).json({ error: 'Unauthorized: missing Bearer token' });
    }
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return res.status(500).json({ error: 'Server misconfigured: JWT_SECRET not set' });
    }
    const payload = jwt.verify(token, secret);
    // Expect payload: { id, email, isAdmin }
    if (!payload || !payload.id || !payload.email) {
      return res.status(401).json({ error: 'Unauthorized: invalid token payload' });
    }
    req.user = {
      id: payload.id,
      email: payload.email,
      isAdmin: !!payload.isAdmin,
    };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized: invalid or expired token' });
  }
}

export function adminRequired(req, res, next) {
  try {
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({ error: 'Forbidden: admin privileges required' });
    }
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Forbidden' });
  }
}
