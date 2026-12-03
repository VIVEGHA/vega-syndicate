import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

export function signToken(user) {
  const secret = process.env.JWT_SECRET || 'dev_fallback_secret';
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/**
 * Attaches req.user if a valid Bearer token is present, without failing if absent.
 */
export async function optionalAuth(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return next();
    }
    const token = header.slice(7);
    const secret = process.env.JWT_SECRET || 'dev_fallback_secret';
    const payload = jwt.verify(token, secret);
    const user = await User.findById(payload.sub).select('-passwordHash');
    if (user) {
      req.user = user;
    }
  } catch {
    // Ignore invalid optional tokens
  }
  return next();
}

export async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required' });
    }
    const token = header.slice(7);
    const secret = process.env.JWT_SECRET || 'dev_fallback_secret';
    const payload = jwt.verify(token, secret);
    const user = await User.findById(payload.sub).select('-passwordHash');
    if (!user) {
      return res.status(401).json({ message: 'Account not found' });
    }
    req.user = user;
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin privileges required' });
  }
  return next();
}
