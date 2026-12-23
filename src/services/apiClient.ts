import type { GradeTier, UserProfile, UserRole } from '../types/game';

/**
 * Cloud Sync Client for Cloudflare Workers + D1 backend.
 * Uses VITE_API_BASE_URL when deployed; gracefully falls back to localStorage / LAN sync mode.
 * Emits sync error notifications so the UI can alert the player if the network drops.
 */
const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '';
const TOKEN_KEY = 'vanlam_academy_jwt_v1';

export const isCloudEnabled = Boolean(API_BASE);

type SyncErrorListener = (message: string) => void;
const syncListeners = new Set<SyncErrorListener>();

export function onApiSyncError(listener: SyncErrorListener): () => void {
  syncListeners.add(listener);
  return () => syncListeners.delete(listener);
}

export function notifySyncError(message: string): void {
  syncListeners.forEach((fn) => fn(message));
}

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore private browsing storage errors
  }
}

export async function apiRequest<T>(path: string, options?: RequestInit): Promise<T | null> {
  if (!API_BASE) return null;
  try {
    const token = getAuthToken();
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options?.headers ?? {}),
      },
    });
    const data = (await res.json().catch(() => null)) as T | null;
    if (!res.ok) {
      if (res.status >= 500) {
        notifySyncError('Máy chủ đồng bộ đang bận. Dữ liệu vẫn được lưu an toàn trên máy.');
      }
      return data;
    }
    return data;
  } catch {
    notifySyncError('Mất kết nối mạng — đang chạy chế độ Ngoại tuyến (Offline).');
    return null;
  }
}

interface CloudAuthResponse {
  ok: boolean;
  token?: string;
  user?: UserProfile;
  error?: string;
}

export async function cloudLogin(username: string, password: string): Promise<CloudAuthResponse | null> {
  if (!isCloudEnabled) return null;
  const res = await apiRequest<CloudAuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });
  if (res?.ok && res.token) setAuthToken(res.token);
  return res;
}

export async function cloudRegister(payload: {
  username: string;
  password: string;
  displayName: string;
  role: UserRole;
  gradeTier: GradeTier;
}): Promise<CloudAuthResponse | null> {
  if (!isCloudEnabled) return null;
  const res = await apiRequest<CloudAuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (res?.ok && res.token) setAuthToken(res.token);
  return res;
}

export async function cloudSaveProgress(payload: {
  userId: string;
  stageId: string;
  stars: number;
  damage: number;
  elapsedSec: number;
}): Promise<boolean> {
  if (!isCloudEnabled) return false;
  const res = await apiRequest<{ ok: boolean }>('/api/progress', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return Boolean(res?.ok);
}
