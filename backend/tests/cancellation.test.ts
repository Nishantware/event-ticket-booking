import { beforeEach, describe, expect, it } from 'vitest';
import { anEvent, bearer, createTestContext } from './helpers.js';

let ctx: ReturnType<typeof createTestContext>;
let admin: string;
let user: string;
let eventId: number;
let bookingId: number;

beforeEach(async () => {
  ctx = createTestContext();
  admin = await ctx.loginAsAdmin();
  user = (await ctx.registerUser()).token;
  eventId = (await ctx.api.post('/api/events').set(bearer(admin)).send(anEvent({ seatsAvailable: 5 }))).body.id;
  bookingId = (await ctx.api.post(`/api/events/${eventId}/book`).set(bearer(user)).send({ tickets: 3 })).body.id;
});

const cancel = (token = user, id = bookingId) => ctx.api.post(`/api/bookings/${id}/cancel`).set(bearer(token));
const seats = async () =>
  (await ctx.api.get('/api/events').set(bearer(user))).body[0].seatsAvailable as number;
const myBooking = async () => (await ctx.api.get('/api/bookings/me').set(bearer(user))).body[0];

describe('POST /api/bookings/:id/cancel', () => {
  it('marks the booking cancelled and returns its seats', async () => {
    const res = await cancel();

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'cancelled', cancellable: false });
    expect(await seats()).toBe(5);
  });

  it('cannot be done twice', async () => {
    await cancel();

    const res = await cancel();

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('This booking is already cancelled');
    expect(await seats()).toBe(5);
  });

  it('is limited to the user who made the booking, even for admins', async () => {
    const other = (await ctx.registerUser('ravi@example.com')).token;

    for (const token of [other, admin]) {
      const res = await cancel(token);
      expect(res.status).toBe(403);
    }
    expect(await seats()).toBe(2);
  });

  it('is refused once the event has started', async () => {
    ctx.clock.current = new Date('2027-03-01T18:30:00.000Z');

    const res = await cancel();

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already started/);
    expect(await myBooking()).toMatchObject({ status: 'confirmed', cancellable: false });
  });

  it('returns 404 for an unknown booking', async () => {
    expect((await cancel(user, 999)).status).toBe(404);
  });
});

describe('deleting an event that has bookings', () => {
  it('cancels upcoming bookings but keeps them in history', async () => {
    await ctx.api.delete(`/api/events/${eventId}`).set(bearer(admin));

    expect(await myBooking()).toMatchObject({ status: 'cancelled', cancellable: false, tickets: 3 });
  });

  it('leaves bookings for a finished event as confirmed', async () => {
    ctx.clock.current = new Date('2027-04-01T00:00:00.000Z');
    await ctx.api.delete(`/api/events/${eventId}`).set(bearer(admin));

    expect(await myBooking()).toMatchObject({ status: 'confirmed' });
  });
});
