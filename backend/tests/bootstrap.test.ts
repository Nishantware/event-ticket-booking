import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { ensureAdmin } from '../src/bootstrap.js';
import { loadConfig } from '../src/config.js';
import { openDatabase } from '../src/db.js';

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'tickets-'));
});
afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe('startup', () => {
  it('creates the configured admin once, and data survives a restart', async () => {
    const path = join(dir, 'data', 'events.db');
    const first = openDatabase(path);
    ensureAdmin(first, 'Admin@Example.com', 'Admin@12345');
    ensureAdmin(first, 'admin@example.com', 'Admin@12345');
    first.close();

    const reopened = openDatabase(path);
    const res = await request(createApp({ db: reopened, jwtSecret: 's' }))
      .post('/api/auth/login')
      .send({ email: 'admin@example.com', password: 'Admin@12345' });

    expect(res.body.user.role).toBe('admin');
    expect(reopened.prepare('SELECT COUNT(*) AS n FROM users').get()).toEqual({ n: 1 });
    reopened.close();
  });

  it('refuses to start without a JWT secret', () => {
    expect(() => loadConfig({})).toThrow(/JWT_SECRET/);
  });

  it('serves the built frontend, including deep links, without hiding API 404s', async () => {
    writeFileSync(join(dir, 'index.html'), '<title>spa</title>');
    const api = request(createApp({ db: openDatabase(':memory:'), jwtSecret: 's', staticDir: dir }));

    expect((await api.get('/bookings')).text).toContain('spa');
    const missing = await api.get('/api/nope');
    expect(missing.status).toBe(404);
    expect(missing.body.error).toBe('Not found');
  });
});
