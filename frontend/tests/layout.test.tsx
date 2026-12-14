import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { customer, fakeApi, renderApp } from './helpers';

describe('top bar', () => {
  it('takes the user home when the app name is clicked', async () => {
    fakeApi({ 'GET /api/bookings/me': { body: [] }, 'GET /api/events': { body: [] } });
    const user = renderApp('/bookings', customer);
    expect(await screen.findByRole('heading', { name: 'My Bookings' })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Turnstile' }));

    expect(await screen.findByRole('heading', { name: 'What’s on' })).toBeInTheDocument();
  });
});