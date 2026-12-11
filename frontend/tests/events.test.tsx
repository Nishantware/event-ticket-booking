import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent, customer, fakeApi, renderApp } from './helpers';

const ticket = async (name: string) =>
  within((await screen.findByRole('heading', { name })).closest('article')!);

describe('events dashboard', () => {
  it('disables booking for sold out and already started events', async () => {
    fakeApi({
      'GET /api/events': {
        body: [
          anEvent(),
          anEvent({ id: 2, name: 'Full House', seatsAvailable: 0 }),
          anEvent({ id: 3, name: 'Underway', startsAt: '2000-01-01T00:00:00.000Z' }),
        ],
      },
    });
    renderApp('/', customer);

    expect((await ticket('Rock Night')).getByRole('button', { name: 'Book' })).toBeEnabled();
    expect((await ticket('Full House')).getByRole('button', { name: 'Sold out' })).toBeDisabled();
    expect((await ticket('Underway')).getByRole('button', { name: 'Started' })).toBeDisabled();
  });

  it('books the chosen number of tickets and refreshes the seats', async () => {
    let seats = 20;
    const calls = fakeApi({
      'GET /api/events': () => ({ body: [anEvent({ seatsAvailable: seats })] }),
      'POST /api/events/1/book': (body) => {
        seats -= body.tickets;
        return { status: 201, body: { id: 9 } };
      },
    });
    const user = renderApp('/', customer);
    const card = await ticket('Rock Night');

    await user.click(card.getByRole('button', { name: 'Book' }));
    await user.clear(card.getByLabelText('Tickets'));
    await user.type(card.getByLabelText('Tickets'), '3');
    expect(card.getByText('₹1,500')).toBeInTheDocument();
    await user.click(card.getByRole('button', { name: 'Confirm booking' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Booked 3 tickets for Rock Night');
    expect(await screen.findByText('17 seats left')).toBeInTheDocument();
    expect(calls.find((c) => c.key === 'POST /api/events/1/book')?.body).toEqual({ tickets: 3 });
  });

  it('shows why a booking was refused', async () => {
    fakeApi({
      'GET /api/events': { body: [anEvent()] },
      'POST /api/events/1/book': { status: 409, body: { error: 'Only 1 seat is available' } },
    });
    const user = renderApp('/', customer);
    const card = await ticket('Rock Night');

    await user.click(card.getByRole('button', { name: 'Book' }));
    await user.click(card.getByRole('button', { name: 'Confirm booking' }));

    expect(await card.findByRole('alert')).toHaveTextContent('Only 1 seat is available');
  });

  it('searches with the chosen filters and can clear them', async () => {
    const calls = fakeApi({
      'GET /api/events': { body: [anEvent()] },
      'GET /api/events/search': { body: [] },
    });
    const user = renderApp('/', customer);
    await ticket('Rock Night');

    await user.type(screen.getByLabelText('Event name'), 'jazz');
    await user.type(screen.getByLabelText('Venue'), 'hall');
    await user.selectOptions(screen.getByLabelText('Category'), 'theatre');
    await user.type(screen.getByLabelText('From date'), '2099-01-01');
    await user.type(screen.getByLabelText('Lowest price'), '100');
    await user.type(screen.getByLabelText('Highest price'), '900');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText(/no events match/i)).toBeInTheDocument();
    const query = Object.fromEntries(calls.at(-1)!.url.searchParams);
    expect(query).toEqual({
      name: 'jazz',
      venue: 'hall',
      category: 'theatre',
      dateFrom: new Date('2099-01-01T00:00:00').toISOString(),
      minPrice: '100',
      maxPrice: '900',
    });

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
  });

  it('reports a failure to load', async () => {
    fakeApi({ 'GET /api/events': { status: 500, body: { error: 'Something went wrong' } } });
    renderApp('/', customer);

    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong');
  });
});
