import { Router } from 'express';
import { z } from 'zod';
import { parse } from '../http/errors.js';
import type { AuthService } from './auth.service.js';

const email = z.string().trim().toLowerCase().pipe(z.email('must be a valid email address'));

const registerSchema = z.object({
  name: z.string('is required').trim().min(1, 'is required').max(80),
  email,
  // bcrypt only reads the first 72 bytes, so longer passwords are refused.
  password: z
    .string('is required')
    .min(8, 'must be at least 8 characters')
    .refine((value) => Buffer.byteLength(value) <= 72, 'must be at most 72 bytes'),
});

const loginSchema = z.object({ email, password: z.string('is required').min(1, 'is required') });

export function authRoutes(auth: AuthService): Router {
  const router = Router();

  router.post('/register', async (req, res) => {
    const body = parse(registerSchema, req.body);
    res.status(201).json(await auth.register(body.name, body.email, body.password));
  });

  router.post('/login', async (req, res) => {
    const body = parse(loginSchema, req.body);
    res.json(await auth.login(body.email, body.password));
  });

  return router;
}
