import type { DatabaseSync } from 'node:sqlite';

export type Role = 'user' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: Role;
}

const SELECT = 'SELECT id, name, email, password_hash AS passwordHash, role FROM users';

/** All SQL touching the users table lives here. */
export class UserRepository {
  constructor(private readonly db: DatabaseSync) {}

  findByEmail(email: string): User | undefined {
    return this.db.prepare(`${SELECT} WHERE email = ?`).get(email) as User | undefined;
  }

  findById(id: number): User | undefined {
    return this.db.prepare(`${SELECT} WHERE id = ?`).get(id) as User | undefined;
  }

  create(user: Omit<User, 'id'>): User {
    const { lastInsertRowid } = this.db
      .prepare('INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run(user.name, user.email, user.passwordHash, user.role);
    return { id: Number(lastInsertRowid), ...user };
  }
}
