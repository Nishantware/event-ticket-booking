import { beforeEach, describe, expect, it } from 'vitest';
import { NOW, anEvent, bearer, createTestContext } from './helpers.js';

let ctx: ReturnType<typeof createTestContext>;
let admin: string;
let user: string;
let eventId: number;

beforeEach(async () => {
  ctx = createTestContext();
  admin = await ctx.loginAsAdmin();
  user = (await ctx.registerUser()).token;
  eventId = (await ctx.api.post('/api/events').set(bearer(admin)).send(anEvent({ seatsAvailable: 5 }))).body.id;
});

const book = (tickets: unknown, token = user, id: number | string = eventId) =>
  ctx.api.post(`/api/events/${id}/book`).set(bearer(token)).send({ tickets });
const seats = async () =>
  (await ctx.api.get('/api/events').set(bearer(user))).body[0].seatsAvailable as number;
const myBookings = async (token = user) => (await ctx.api.get('/api/bookings/me').set(bearer(token))).body;

describe('POST /api/events/:id/book', () => {
  it('records the booking and reduces the seats available', async () => {
    const res = await book(2);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: expect.any(Number),
      tickets: 2,
      totalPrice: 999,
      bookedAt: NOW.toISOString(),
      status: 'confirmed',
      cancellable: true,
      event: {
        id: eventId,
        code: 'ROCK-001',
        name: 'Rock Night',
        venue: 'Phoenix Arena',
        startsAt: '2027-03-01T18:30:00.000Z',
      },
    });
    expect(await seats()).toBe(3);
  });

  it('keeps the price paid even if the event price changes later', async () => {
    await book(2);
    await ctx.api.put(`/api/events/${eventId}`).set(bearer(admin)).send({ price: 2000 });

    expect((await myBookings())[0].totalPrice).toBe(999);
  });

  it('allows booking exactly the remaining seats, then reports sold out', async () => {
    expect((await book(5)).status).toBe(201);

    const res = await book(1);

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('This event is sold out');
  });

  it('rejects more tickets than are available without changing seats', async () => {
    const res = await book(6);

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Only 5 seats are available');
    expect(await seats()).toBe(5);
    expect(await myBookings()).toEqual([]);
  });

  it.each([0, -1, 1.5, '2', null, undefined])('rejects a ticket count of %j', async (tickets) => {
    const res = await book(tickets);

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('tickets');
    expect(await seats()).toBe(5);
  });

  it.each([
    ['has started exactly now', '2027-03-01T18:30:00.000Z'],
    ['is long past', '2027-04-01T00:00:00.000Z'],
  ])('refuses an event that %s', async (_label, time) => {
    ctx.clock.current = new Date(time);

    const res = await book(1);

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already started/);
  });

  it('returns 404 for a missing or deleted event', async () => {
    expect((await book(1, user, 999)).status).toBe(404);
    await ctx.api.delete(`/api/events/${eventId}`).set(bearer(admin));
    expect((await book(1)).status).toBe(404);
  });

  it('requires a token', async () => {
    expect((await ctx.api.post(`/api/events/${eventId}/book`).send({ tickets: 1 })).status).toBe(401);
  });
});

describe('GET /api/bookings/me', () => {
  it('shows only the caller’s bookings, newest first', async () => {
    const other = (await ctx.registerUser('ravi@example.com')).token;
    await book(1);
    ctx.clock.current = new Date(NOW.getTime() + 60_000);
    await book(2);
    await book(1, other);

    const mine = await myBookings();

    expect(mine.map((b: { tickets: number }) => b.tickets)).toEqual([2, 1]);
  });

  it('requires a token', async () => {
    expect((await ctx.api.get('/api/bookings/me')).status).toBe(401);
  });
});
