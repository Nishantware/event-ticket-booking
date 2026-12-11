import type { RequestHandler } from 'express';
import type { AuthService } from '../auth/auth.service.js';
import type { User } from '../users/user.repository.js';
import { AppError } from './errors.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export function requireAuth(auth: AuthService): RequestHandler {
  return (req, _res, next) => {
    const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
    if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Please log in to continue');
    req.user = auth.authenticate(token);
    next();
  };
}

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== 'admin') throw new AppError(403, 'Only an admin can do that');
  next();
};
