import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anEvent, customer, fakeApi, renderApp } from './helpers';

const session = { token: 'abc', user: customer };

describe('signing in', () => {
  it('sends visitors without a session to the login form', () => {
    renderApp('/bookings');
    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });

  it('logs in and then shows upcoming events using the token', async () => {
    const calls = fakeApi({
      'POST /api/auth/login': { body: session },
      'GET /api/events': { body: [anEvent()] },
    });
    const user = renderApp('/login');

    await user.type(screen.getByLabelText('Email'), customer.email);
    await user.type(screen.getByLabelText('Password'), 'Passw0rd!');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(calls.at(-1)?.auth).toBe('Bearer abc');
  });

  it('shows the server error when login fails', async () => {
    fakeApi({ 'POST /api/auth/login': { status: 401, body: { error: 'Invalid email or password' } } });
    const user = renderApp('/login');

    await user.type(screen.getByLabelText('Email'), customer.email);
    await user.type(screen.getByLabelText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

    it('registers, then asks the new user to log in instead of signing them in', async () => {
    const calls = fakeApi({ 'POST /api/auth/register': { status: 201, body: session } });
    const user = renderApp('/register');

    await user.type(screen.getByLabelText('Name'), 'Asha');
    await user.type(screen.getByLabelText('Email'), customer.email);
    await user.type(screen.getByLabelText('Password'), 'Passw0rd!');
    await user.type(screen.getByLabelText('Confirm password'), 'Passw0rd!');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Registration successful. Please log in');
    expect(localStorage.getItem('session')).toBeNull();
    expect(calls).toHaveLength(1);
    expect(calls[0]?.body).toEqual({ name: 'Asha', email: customer.email, password: 'Passw0rd!' });
  });

  it('does not register when the two passwords differ', async () => {
    const calls = fakeApi({});
    const user = renderApp('/register');

    await user.type(screen.getByLabelText('Name'), 'Asha');
    await user.type(screen.getByLabelText('Email'), customer.email);
    await user.type(screen.getByLabelText('Password'), 'Passw0rd!');
    await user.type(screen.getByLabelText('Confirm password'), 'Different1!');
    await user.click(screen.getByRole('button', { name: 'Create account' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Passwords do not match');
    expect(calls).toHaveLength(0);
  });

  it('can reveal the typed passwords', async () => {
    const user = renderApp('/register');

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    await user.click(screen.getByLabelText('Show password'));

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');
    expect(screen.getByLabelText('Confirm password')).toHaveAttribute('type', 'text');
  });

  it('returns to login when the session has expired', async () => {
    fakeApi({ 'GET /api/events': { status: 401, body: { error: 'expired' } } });
    renderApp('/', customer);

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument();
    expect(localStorage.getItem('session')).toBeNull();
  });

  it('logs out on request', async () => {
    fakeApi({ 'GET /api/events': { body: [] } });
    const user = renderApp('/', customer);

    await user.click(screen.getByRole('button', { name: 'Log out' }));

    expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument();
  });
});