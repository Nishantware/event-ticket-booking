import { beforeEach, describe, expect, it } from 'vitest';
import { anEvent, bearer, createTestContext } from './helpers.js';

let ctx: ReturnType<typeof createTestContext>;
let admin: string;
let user: string;

beforeEach(async () => {
  ctx = createTestContext();
  admin = await ctx.loginAsAdmin();
  user = (await ctx.registerUser()).token;
});

const create = (overrides = {}) => ctx.api.post('/api/events').set(bearer(admin)).send(anEvent(overrides));

describe('access control', () => {
  it.each([
    ['get', '/api/events'],
    ['get', '/api/events/search'],
    ['post', '/api/events'],
    ['put', '/api/events/1'],
    ['delete', '/api/events/1'],
  ] as const)('requires a token for %s %s', async (method, path) => {
    const res = await ctx.api[method](path);
    expect(res.status).toBe(401);
  });

  it('rejects a forged token', async () => {
    const res = await ctx.api.get('/api/events').set(bearer('not.a.token'));
    expect(res.status).toBe(401);
  });

  it.each([
    ['post', '/api/events'],
    ['put', '/api/events/1'],
    ['delete', '/api/events/1'],
  ] as const)('forbids a normal user from %s %s', async (method, path) => {
    const res = await ctx.api[method](path).set(bearer(user)).send(anEvent());
    expect(res.status).toBe(403);
  });
});

describe('POST /api/events', () => {
  it('stores and returns every event field', async () => {
    const res = await create();

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.any(Number), ...anEvent() });
  });

  it('rejects a duplicate event code, ignoring case and spaces', async () => {
    await create();
    const res = await create({ code: ' rock-001 ', name: 'Copy' });

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Event code ROCK-001 is already in use');
  });

  it.each([
    ['code', { code: '' }],
    ['name', { name: undefined }],
    ['venue', { venue: '   ' }],
    ['category', { category: '' }],
    ['startsAt', { startsAt: 'next friday' }],
    ['startsAt', { startsAt: '2027-03-01T18:30:00' }], // no timezone: ambiguous
    ['price', { price: -1 }],
    ['price', { price: 10.999 }],
    ['seatsAvailable', { seatsAvailable: 1.5 }],
    ['seatsAvailable', { seatsAvailable: -1 }],
  ])('rejects an invalid %s', async (field, overrides) => {
    const res = await create(overrides);

    expect(res.status).toBe(400);
    expect(res.body.error).toContain(field);
  });
});

describe('GET /api/events', () => {
  it('lists only upcoming events, soonest first', async () => {
    await create({ code: 'LATER', startsAt: '2027-06-01T10:00:00Z' });
    await create({ code: 'PAST', startsAt: '2027-01-01T10:00:00Z' });
    await create({ code: 'SOON', startsAt: '2027-02-01T10:00:00+05:30' });

    const res = await ctx.api.get('/api/events').set(bearer(user));

    expect(res.status).toBe(200);
    expect(res.body.map((e: { code: string }) => e.code)).toEqual(['SOON', 'LATER']);
  });
});

describe('PUT /api/events/:id', () => {
  it('updates only the supplied fields', async () => {
    const { body } = await create();

    const res = await ctx.api.put(`/api/events/${body.id}`).set(bearer(admin)).send({ price: 650, venue: 'Town Hall' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ...body, price: 650, venue: 'Town Hall' });
  });

  it('lets an event keep its own code', async () => {
    const { body } = await create();
    const res = await ctx.api.put(`/api/events/${body.id}`).set(bearer(admin)).send(anEvent({ name: 'Renamed' }));
    expect(res.status).toBe(200);
  });

  it('rejects taking another event’s code and changes nothing', async () => {
    await create();
    const { body } = await create({ code: 'JAZZ-1' });

    const res = await ctx.api.put(`/api/events/${body.id}`).set(bearer(admin)).send({ code: 'rock-001' });

    expect(res.status).toBe(409);
    const list = await ctx.api.get('/api/events').set(bearer(user));
    expect(list.body.map((e: { code: string }) => e.code).sort()).toEqual(['JAZZ-1', 'ROCK-001']);
  });

  it('rejects an empty update', async () => {
    const { body } = await create();
    const res = await ctx.api.put(`/api/events/${body.id}`).set(bearer(admin)).send({});
    expect(res.status).toBe(400);
  });

  it.each(['999', 'abc'])('returns 404 for unknown id %s', async (id) => {
    const res = await ctx.api.put(`/api/events/${id}`).set(bearer(admin)).send({ price: 1 });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/events/:id', () => {
  it('removes the event and frees its code', async () => {
    const { body } = await create();

    const res = await ctx.api.delete(`/api/events/${body.id}`).set(bearer(admin));

    expect(res.status).toBe(204);
    expect((await ctx.api.get('/api/events').set(bearer(user))).body).toEqual([]);
    expect((await create()).status).toBe(201);
  });

  it('returns 404 when deleting twice', async () => {
    const { body } = await create();
    await ctx.api.delete(`/api/events/${body.id}`).set(bearer(admin));
    const res = await ctx.api.delete(`/api/events/${body.id}`).set(bearer(admin));
    expect(res.status).toBe(404);
  });
});
