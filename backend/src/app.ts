import express, { type Express } from 'express';
import type { DatabaseSync } from 'node:sqlite';
import { authRoutes } from './auth/auth.routes.js';
import { AuthService } from './auth/auth.service.js';
import { errorHandler } from './http/errors.js';
import { UserRepository } from './users/user.repository.js';

export interface AppDependencies {
  db: DatabaseSync;
  jwtSecret: string;
  /** Injectable so time-based business rules can be tested deterministically. */
  now?: () => Date;
}

/** Composition root: builds repositories, services and routes. */
export function createApp({ db, jwtSecret }: AppDependencies): Express {
  const auth = new AuthService(new UserRepository(db), jwtSecret);

  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes(auth));
  app.use(errorHandler);
  return app;
}
