import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { customer, fakeApi, renderApp } from './helpers';

const aBooking = (id: number, name: string, overrides = {}) => ({
  id,
  tickets: 2,
  totalPrice: 1000,
  bookedAt: '2027-01-15T10:00:00.000Z',
  status: 'confirmed',
  cancellable: true,
  event: { id, code: `E${id}`, name, venue: 'Phoenix Arena', startsAt: '2099-03-01T18:30:00.000Z' },
  ...overrides,
});

const row = async (name: string) =>
  within((await screen.findByRole('heading', { name })).closest('article')!);

describe('My Bookings', () => {
  it('offers Cancel only on bookings that can still be cancelled', async () => {
    fakeApi({
      'GET /api/bookings/me': {
        body: [
          aBooking(1, 'Rock Night'),
          aBooking(2, 'Old Play', { cancellable: false }),
          aBooking(3, 'Derby', { status: 'cancelled', cancellable: false }),
        ],
      },
    });
    renderApp('/bookings', customer);

    expect((await row('Rock Night')).getByRole('button', { name: 'Cancel booking' })).toBeInTheDocument();
    expect((await row('Old Play')).queryByRole('button')).not.toBeInTheDocument();
    expect((await row('Derby')).getByText('Cancelled')).toBeInTheDocument();
  });

  it('cancels after confirmation', async () => {
    let status = 'confirmed';
    const calls = fakeApi({
      'GET /api/bookings/me': () => ({
        body: [aBooking(1, 'Rock Night', { status, cancellable: status === 'confirmed' })],
      }),
      'POST /api/bookings/1/cancel': () => {
        status = 'cancelled';
        return { body: {} };
      },
    });
    const user = renderApp('/bookings', customer);
    const card = await row('Rock Night');

    await user.click(card.getByRole('button', { name: 'Cancel booking' }));
    expect(calls.some((c) => c.key.startsWith('POST'))).toBe(false);
    await user.click(card.getByRole('button', { name: 'Yes, cancel it' }));

    expect(await screen.findByText('Cancelled')).toBeInTheDocument();
  });

  it('invites the user to browse when there are none', async () => {
    fakeApi({ 'GET /api/bookings/me': { body: [] } });
    renderApp('/bookings', customer);

    expect(await screen.findByRole('link', { name: 'Browse events' })).toBeInTheDocument();
  });
});
