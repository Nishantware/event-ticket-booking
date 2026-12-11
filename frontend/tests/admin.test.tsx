import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { admin, anEvent, customer, fakeApi, renderApp } from './helpers';

const row = async (name: string) =>
  within((await screen.findByRole('heading', { name })).closest('li')!);

async function fillEventForm(user: ReturnType<typeof renderApp>) {
  await user.type(screen.getByLabelText('Event code'), 'JAZZ-1');
  await user.type(screen.getByLabelText('Name'), 'Jazz Evening');
  await user.type(screen.getByLabelText('Venue'), 'Town Hall');
  await user.type(screen.getByLabelText('Category'), 'concert');
  await user.type(screen.getByLabelText('Date and time'), '2099-05-01T19:00');
  await user.type(screen.getByLabelText('Ticket price (₹)'), '750');
  await user.type(screen.getByLabelText('Seats available'), '60');
}

describe('admin', () => {
  it('is hidden from normal users', async () => {
    fakeApi({ 'GET /api/events': { body: [] } });
    renderApp('/admin', customer);

    expect(await screen.findByText(/no upcoming events/i)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Manage events' })).not.toBeInTheDocument();
  });

  it('adds an event', async () => {
    const calls = fakeApi({
      'GET /api/events': { body: [] },
      'POST /api/events': { status: 201, body: anEvent() },
    });
    const user = renderApp('/admin', admin);

    await fillEventForm(user);
    await user.click(screen.getByRole('button', { name: 'Add event' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Added Jazz Evening');
    expect(calls.find((c) => c.key === 'POST /api/events')?.body).toEqual({
      code: 'JAZZ-1',
      name: 'Jazz Evening',
      venue: 'Town Hall',
      category: 'concert',
      startsAt: new Date('2099-05-01T19:00').toISOString(),
      price: 750,
      seatsAvailable: 60,
    });
  });

  it('shows a duplicate code error and keeps what was typed', async () => {
    fakeApi({
      'GET /api/events': { body: [] },
      'POST /api/events': { status: 409, body: { error: 'Event code JAZZ-1 is already in use' } },
    });
    const user = renderApp('/admin', admin);

    await fillEventForm(user);
    await user.click(screen.getByRole('button', { name: 'Add event' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('already in use');
    expect(screen.getByLabelText('Name')).toHaveValue('Jazz Evening');
  });

  it('updates an event without overwriting the live seat count', async () => {
    const calls = fakeApi({
      'GET /api/events': { body: [anEvent()] },
      'PUT /api/events/1': { body: anEvent({ price: 650 }) },
    });
    const user = renderApp('/admin', admin);
    await user.click((await row('Rock Night')).getByRole('button', { name: 'Edit' }));

    expect(screen.queryByLabelText('Seats available')).not.toBeInTheDocument();
    await user.clear(screen.getByLabelText('Ticket price (₹)'));
    await user.type(screen.getByLabelText('Ticket price (₹)'), '650');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Saved Rock Night');
    const body = calls.find((c) => c.key === 'PUT /api/events/1')?.body;
    expect(body).toMatchObject({ price: 650, code: 'ROCK-001' });
    expect(body).not.toHaveProperty('seatsAvailable');
  });

  it('adds seats', async () => {
    const calls = fakeApi({
      'GET /api/events': { body: [anEvent()] },
      'POST /api/events/1/add-seats': { body: anEvent({ seatsAvailable: 70 }) },
    });
    const user = renderApp('/admin', admin);
    const card = await row('Rock Night');

    await user.type(card.getByLabelText('Seats to add'), '50');
    await user.click(card.getByRole('button', { name: 'Add seats' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Added 50 seats to Rock Night');
    expect(calls.find((c) => c.key.endsWith('add-seats'))?.body).toEqual({ seats: 50 });
  });

  it('deletes only after confirmation', async () => {
    const calls = fakeApi({
      'GET /api/events': { body: [anEvent()] },
      'DELETE /api/events/1': { status: 204 },
    });
    const user = renderApp('/admin', admin);
    const card = await row('Rock Night');

    await user.click(card.getByRole('button', { name: 'Delete' }));
    expect(calls.some((c) => c.key.startsWith('DELETE'))).toBe(false);
    await user.click(card.getByRole('button', { name: 'Yes, delete it' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Deleted Rock Night');
  });
});
