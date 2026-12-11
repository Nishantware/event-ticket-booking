import bcrypt from 'bcryptjs';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { openDatabase } from '../src/db.js';

export const NOW = new Date('2027-01-15T10:00:00.000Z');
export const JWT_SECRET = 'test-secret';

/** Builds an isolated app with its own database and a controllable clock. */
export function createTestContext() {
  const db = openDatabase(':memory:');
  const clock = { current: NOW };
  const app = createApp({ db, jwtSecret: JWT_SECRET, now: () => clock.current });
  const api = request(app);

  async function registerUser(email = 'asha@example.com') {
    const res = await api
      .post('/api/auth/register')
      .send({ name: 'Asha', email, password: 'Passw0rd!' });
    return { token: res.body.token as string, id: res.body.user?.id as number };
  }

  async function loginAsAdmin() {
    db.prepare(
      `INSERT OR IGNORE INTO users (name, email, password_hash, role)
       VALUES ('Admin', 'admin@example.com', ?, 'admin')`,
    ).run(bcrypt.hashSync('Admin@12345', 4));
    const res = await api
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'Admin@12345' });
    return res.body.token as string;
  }

  return { db, api, clock, registerUser, loginAsAdmin };
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export const anEvent = (overrides: Record<string, unknown> = {}) => ({
  code: 'ROCK-001',
  name: 'Rock Night',
  venue: 'Phoenix Arena',
  category: 'concert',
  startsAt: '2027-03-01T18:30:00.000Z',
  price: 499.5,
  seatsAvailable: 100,
  ...overrides,
});
