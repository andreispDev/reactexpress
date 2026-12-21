import { apiErrorSchema } from '@app/shared';
import { config } from './env';

export class ApiRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly requestId?: string,
  ) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body !== undefined && !headers.has('content-type')) {
    headers.set('content-type', 'application/json');
  }

  const res = await fetch(`${config.apiUrl}/api/v1${path}`, { ...init, headers });

  if (!res.ok) {
    const body: unknown = await res.json().catch(() => null);
    const parsed = apiErrorSchema.safeParse(body);
    if (parsed.success) {
      const { code, message, requestId } = parsed.data.error;
      throw new ApiRequestError(res.status, code, message, requestId);
    }
    throw new ApiRequestError(res.status, 'HTTP_ERROR', res.statusText || 'Request failed');
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
