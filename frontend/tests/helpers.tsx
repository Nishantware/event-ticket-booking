import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { App } from '../src/App';

export const customer = { id: 2, name: 'Asha', email: 'asha@example.com', role: 'user' };
export const admin = { id: 1, name: 'Admin', email: 'admin@example.com', role: 'admin' };

export const anEvent = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  code: 'ROCK-001',
  name: 'Rock Night',
  venue: 'Phoenix Arena',
  category: 'concert',
  startsAt: '2099-03-01T18:30:00.000Z',
  price: 500,
  seatsAvailable: 20,
  ...overrides,
});

type Reply = { status?: number; body?: unknown };
type Routes = Record<string, Reply | ((body: any, url: URL) => Reply)>;

/** Replaces fetch with a table of "METHOD /path" replies and records the calls. */
export function fakeApi(routes: Routes) {
  const calls: { key: string; url: URL; body: any; auth?: string }[] = [];
  vi.stubGlobal('fetch', async (input: string, init: RequestInit = {}) => {
    const url = new URL(input, 'http://localhost');
    const key = `${init.method ?? 'GET'} ${url.pathname}`;
    const body = init.body ? JSON.parse(init.body as string) : undefined;
    calls.push({ key, url, body, auth: (init.headers as Record<string, string>)?.Authorization });
    const route = routes[key];
    if (!route) throw new Error(`Unexpected request: ${key}`);
    const { status = 200, body: payload } = typeof route === 'function' ? route(body, url) : route;
    return new Response(status === 204 ? null : JSON.stringify(payload), { status });
  });
  return calls;
}

export function renderApp(path = '/', user?: typeof customer) {
  if (user) localStorage.setItem('session', JSON.stringify({ token: 'test-token', user }));
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
  return userEvent.setup();
}
