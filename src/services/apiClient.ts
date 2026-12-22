/**
 * Cloud Sync Client for Cloudflare Workers + D1 backend.
 * Uses VITE_API_BASE_URL when deployed; gracefully falls back to localStorage offline mode.
 */
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

export const isCloudEnabled = Boolean(API_BASE);

export async function apiRequest<T>(path: string, options?: RequestInit): Promise<T | null> {
  if (!API_BASE) return null;
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options?.headers ?? {}) },
      ...options,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}
