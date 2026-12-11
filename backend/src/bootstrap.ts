import bcrypt from 'bcryptjs';
import type { DatabaseSync } from 'node:sqlite';
import { UserRepository } from './users/user.repository.js';

/** Registration only creates normal users, so the first admin comes from config. */
export function ensureAdmin(db: DatabaseSync, email: string, password: string): void {
  const users = new UserRepository(db);
  const normalised = email.trim().toLowerCase();
  if (users.findByEmail(normalised)) return;
  users.create({
    name: 'Admin',
    email: normalised,
    passwordHash: bcrypt.hashSync(password, 10),
    role: 'admin',
  });
}
