import express, { type Express } from 'express';
import type { DatabaseSync } from 'node:sqlite';

export interface AppDependencies {
  db: DatabaseSync;
  jwtSecret: string;
  /** Injectable so time-based business rules can be tested deterministically. */
  now?: () => Date;
}

export function createApp(_deps: AppDependencies): Express {
  const app = express();
  app.use(express.json());
  return app;
}
