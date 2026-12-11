import { beforeEach, describe, expect, it } from 'vitest';
import { anEvent, bearer, createTestContext } from './helpers.js';

let ctx: ReturnType<typeof createTestContext>;
let admin: string;
let eventId: number;

beforeEach(async () => {
  ctx = createTestContext();
  admin = await ctx.loginAsAdmin();
  eventId = (await ctx.api.post('/api/events').set(bearer(admin)).send(anEvent({ seatsAvailable: 5 }))).body.id;
});

const addSeats = (seats: unknown, token = admin, id = eventId) =>
  ctx.api.post(`/api/events/${id}/add-seats`).set(bearer(token)).send({ seats });

describe('POST /api/events/:id/add-seats', () => {
  it('increases the seats available', async () => {
    const res = await addSeats(50);

    expect(res.status).toBe(200);
    expect(res.body.seatsAvailable).toBe(55);
  });

  it.each([0, -5, 2.5, '10', undefined])('rejects %j seats', async (seats) => {
    const res = await addSeats(seats);

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('seats');
  });

  it('rejects a total beyond the supported maximum', async () => {
    const res = await addSeats(1_000_000);
    expect(res.status).toBe(400);
  });

  it('is admin only', async () => {
    const user = (await ctx.registerUser()).token;
    expect((await addSeats(10, user)).status).toBe(403);
  });

  it('returns 404 for an unknown event', async () => {
    expect((await addSeats(10, admin, 999)).status).toBe(404);
  });
});
