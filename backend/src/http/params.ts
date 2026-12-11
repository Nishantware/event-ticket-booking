import { AppError } from './errors.js';

/** Route ids must be positive integers; anything else cannot exist. */
export function parseId(raw: unknown, resource: string): number {
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id < 1) throw new AppError(404, `${resource} not found`);
  return id;
}
