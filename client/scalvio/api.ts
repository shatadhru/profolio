// Route: /scalvio/api.ts
// Scalvio Bangladesh
import { createClient } from '@scalvio/supabase/client';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api').replace(/\/$/, '');

export interface ApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const supabase = createClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (session?.access_token) {
    headers.set('Authorization', `Bearer ${session.access_token}`);
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });
    const text = await res.text();
    let json: ApiResponse<T> | null = null;
    try {
      json = text ? (JSON.parse(text) as ApiResponse<T>) : null;
    } catch {
      return {
        ok: false,
        error: `Unexpected server response (${res.status})`,
      };
    }
    if (!res.ok) {
      return {
        ok: false,
        error: json?.error || `Request failed with status ${res.status}`,
      };
    }
    return json ?? { ok: true };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error && err.message && !err.message.includes('Failed to fetch')
          ? err.message
          : 'Unable to connect to the backend server. Ensure the Express server is running on port 8000.',
    };
  }
}
