import { beforeEach, describe, expect, it } from 'vitest';
import { createTestContext } from './helpers.js';

let ctx: ReturnType<typeof createTestContext>;
beforeEach(() => {
  ctx = createTestContext();
});

const user = { name: 'Asha', email: 'asha@example.com', password: 'Passw0rd!' };

describe('POST /api/auth/register', () => {
  it('creates a normal user and returns a token without the password hash', async () => {
    const res = await ctx.api.post('/api/auth/register').send(user);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: expect.any(Number), name: 'Asha', email: user.email, role: 'user' });
  });

  it('ignores any attempt to register as an admin', async () => {
    const res = await ctx.api.post('/api/auth/register').send({ ...user, role: 'admin' });

    expect(res.body.user.role).toBe('user');
  });

  it('rejects an email that is already registered, ignoring case', async () => {
    await ctx.api.post('/api/auth/register').send(user);
    const res = await ctx.api.post('/api/auth/register').send({ ...user, email: 'ASHA@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already registered/i);
  });

  it.each([
    ['name', { ...user, name: '  ' }],
    ['email', { ...user, email: 'not-an-email' }],
    ['password', { ...user, password: 'short' }],
    ['password', { ...user, password: 'x'.repeat(73) }],
  ])('rejects an invalid %s with a clear error', async (field, body) => {
    const res = await ctx.api.post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error).toContain(field);
  });

  it('rejects malformed JSON with a clear error', async () => {
    const res = await ctx.api.post('/api/auth/register').set('Content-Type', 'application/json').send('{oops');

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/valid JSON/);
  });

  it('reports an oversized body as a client error, not a server fault', async () => {
    const res = await ctx.api.post('/api/auth/register').send({ ...user, name: 'x'.repeat(200_000) });

    expect(res.status).toBe(413);
    expect(res.body.error).toMatch(/too large/);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await ctx.api.post('/api/auth/register').send(user);
  });

  it('returns a token for correct credentials', async () => {
    const res = await ctx.api.post('/api/auth/login').send({ email: user.email, password: user.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it.each([
    ['wrong password', { email: user.email, password: 'nope-nope' }],
    ['unknown email', { email: 'who@example.com', password: user.password }],
  ])('rejects a %s with the same generic message', async (_label, body) => {
    const res = await ctx.api.post('/api/auth/login').send(body);

    expect(res.status).toBe(401);
    expect(res.body.error).toBe('Invalid email or password');
  });
});
