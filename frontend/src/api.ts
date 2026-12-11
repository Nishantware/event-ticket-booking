import { useCallback } from 'react';
import { useSession } from './session';

export type Api = <T = unknown>(path: string, method?: string, body?: unknown) => Promise<T>;

/** One place that adds the token, parses replies and turns failures into errors. */
export async function request<T>(
  path: string,
  { method = 'GET', body, token }: { method?: string; body?: unknown; token?: string } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check that the backend is running.');
  }

  const data = response.status === 204 ? undefined : await response.json().catch(() => undefined);
  if (!response.ok) {
    throw new ApiError(response.status, data?.error ?? 'Cannot reach the server. Check that the backend is running.');
  }
  return data as T;
}

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** An authenticated request function that ends the session if the token is refused. */
export function useApi(): Api {
  const { session, signOut } = useSession();
  const token = session?.token;

  return useCallback(
    async <T,>(path: string, method?: string, body?: unknown) => {
      try {
        return await request<T>(path, { method, body, token });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) signOut();
        throw error;
      }
    },
    [token, signOut],
  );
}
