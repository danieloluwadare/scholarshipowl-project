import type { ApiError } from '@app/shared';

/**
 * Thin fetch wrapper that:
 *   - prepends the API base URL from runtime config
 *   - parses JSON responses
 *   - throws a typed error on non-2xx
 *
 * Auto-imported in Nuxt as `useApi()` — no manual import needed.
 */
export function useApi() {
  const config = useRuntimeConfig();
  const baseUrl = config.public.apiBaseUrl;

  async function request<T>(
    path: string,
    init: RequestInit & { query?: Record<string, unknown> } = {},
  ): Promise<T> {
    const { query, headers, ...rest } = init;
    const url = new URL(path.replace(/^\//, ''), baseUrl.replace(/\/?$/, '/'));
    if (query) {
      for (const [k, v] of Object.entries(query)) {
        if (v !== undefined && v !== null && v !== '') {
          url.searchParams.set(k, String(v));
        }
      }
    }

    const res = await fetch(url.toString(), {
      ...rest,
      headers: {
        'content-type': 'application/json',
        ...headers,
      },
    });

    if (!res.ok) {
      let body: ApiError | undefined;
      try {
        body = await res.json();
      } catch {
        // ignore
      }
      const message = body?.error?.message ?? `Request failed: ${res.status}`;
      const err = new Error(message) as Error & { status: number; code?: string; details?: unknown };
      err.status = res.status;
      err.code = body?.error?.code;
      err.details = body?.error?.details;
      throw err;
    }

    if (res.status === 204) return undefined as T;
    return (await res.json()) as T;
  }

  return {
    get:    <T>(path: string, query?: Record<string, unknown>) => request<T>(path, { method: 'GET', query }),
    post:   <T>(path: string, body?: unknown)                  => request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
    patch:  <T>(path: string, body?: unknown)                  => request<T>(path, { method: 'PATCH', body: body ? JSON.stringify(body) : undefined }),
  };
}
