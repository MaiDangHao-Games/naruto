import { create } from 'zustand';
import { cloudLogin, cloudRegister, isCloudEnabled, setAuthToken } from '../services/apiClient';
import type { GradeTier, UserProfile, UserRole } from '../types/game';

interface StoredAccount extends UserProfile {
  password: string;
}

const ACCOUNTS_KEY = 'vanlam_academy_accounts_v1';
const SESSION_KEY = 'vanlam_academy_session_v1';

const DEFAULT_ACCOUNTS: StoredAccount[] = [
  {
    id: 'acc-demo-student',
    username: 'hocvien01',
    password: '123456',
    displayName: 'Nguyễn Minh Anh',
    role: 'student',
    gradeTier: 2,
    gold: 500,
    stars: 3,
    level: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'acc-demo-teacher',
    username: 'giaovien01',
    password: '123456',
    displayName: 'Thầy Văn Lâm',
    role: 'teacher',
    gradeTier: 2,
    gold: 9999,
    stars: 45,
    level: 20,
    createdAt: new Date().toISOString(),
  },
];

function loadAccounts(): StoredAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(DEFAULT_ACCOUNTS));
      return DEFAULT_ACCOUNTS;
    }
    const parsed = JSON.parse(raw) as StoredAccount[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_ACCOUNTS;
  } catch {
    return DEFAULT_ACCOUNTS;
  }
}

function saveAccounts(accounts: StoredAccount[]) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

function mergeAccountLists(a: StoredAccount[], b: StoredAccount[]): StoredAccount[] {
  const map = new Map<string, StoredAccount>();
  for (const acc of [...DEFAULT_ACCOUNTS, ...a, ...b]) {
    if (acc?.username) {
      map.set(acc.username.trim().toLowerCase(), {
        ...acc,
        username: acc.username.trim().toLowerCase(),
      });
    }
  }
  return Array.from(map.values());
}

/**
 * Sync localStorage accounts with the local Vite LAN server (/api/local-accounts)
 * so accounts registered on PC work immediately on Mobile (and vice versa).
 */
export async function syncAccountsWithServer(): Promise<StoredAccount[]> {
  const local = loadAccounts();
  try {
    const res = await fetch('/api/local-accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ accounts: local }),
    });
    if (!res.ok) return local;
    const data = (await res.json()) as { accounts?: StoredAccount[] };
    const merged = mergeAccountLists(local, Array.isArray(data.accounts) ? data.accounts : []);
    saveAccounts(merged);
    return merged;
  } catch {
    return local;
  }
}

function loadSession(): UserProfile | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

interface RegisterPayload {
  username: string;
  password: string;
  displayName: string;
  role: UserRole;
  gradeTier: GradeTier;
}

interface AuthState {
  user: UserProfile | null;
  login: (username: string, password: string) => { ok: boolean; error?: string };
  loginAsync: (username: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (payload: RegisterPayload) => { ok: boolean; error?: string };
  registerAsync: (payload: RegisterPayload) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  // Always start on Auth screen per user request, even if a saved session exists,
  // or loadSession if desired. To guarantee entry is always Login/Register on fresh load,
  // we keep user = null initially and expose saved session only after login.
  user: null,

  loginAsync: async (username, password) => {
    if (isCloudEnabled) {
      const cloudRes = await cloudLogin(username, password);
      if (cloudRes) {
        if (cloudRes.ok && cloudRes.user) {
          localStorage.setItem(SESSION_KEY, JSON.stringify(cloudRes.user));
          set({ user: cloudRes.user });
          return { ok: true };
        }
        return { ok: false, error: cloudRes.error ?? 'Sai tên đăng nhập hoặc mật khẩu.' };
      }
    }
    await syncAccountsWithServer();
    return get().login(username, password);
  },

  registerAsync: async (payload) => {
    if (isCloudEnabled) {
      const cloudRes = await cloudRegister(payload);
      if (cloudRes) {
        if (cloudRes.ok && cloudRes.user) {
          localStorage.setItem(SESSION_KEY, JSON.stringify(cloudRes.user));
          set({ user: cloudRes.user });
          return { ok: true };
        }
        return { ok: false, error: cloudRes.error ?? 'Không thể đăng ký tài khoản.' };
      }
    }
    await syncAccountsWithServer();
    return get().register(payload);
  },

  login: (username, password) => {
    const cleanUser = username.trim().toLowerCase();
    if (!cleanUser) {
      return { ok: false, error: 'Vui lòng nhập tên đăng nhập.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Mật khẩu phải có tối thiểu 6 ký tự.' };
    }

    const accounts = loadAccounts();
    const found = accounts.find(
      (acc) => acc.username.toLowerCase() === cleanUser && acc.password === password,
    );

    if (!found) {
      return {
        ok: false,
        error: 'Sai tên đăng nhập hoặc mật khẩu. (Gợi ý thử nhanh: hocvien01 / 123456)',
      };
    }

    const { password: _pwd, ...profile } = found;
    localStorage.setItem(SESSION_KEY, JSON.stringify(profile));
    set({ user: profile });
    return { ok: true };
  },

  register: ({ username, password, displayName, role, gradeTier }) => {
    const cleanUser = username.trim().toLowerCase();
    const cleanName = displayName.trim();

    if (!/^[a-z0-9_]{3,20}$/.test(cleanUser)) {
      return {
        ok: false,
        error: 'Tên đăng nhập gồm 3–20 ký tự chữ thường, số hoặc dấu gạch dưới (_).',
      };
    }
    if (cleanName.length < 2) {
      return { ok: false, error: 'Vui lòng nhập họ và tên hiển thị.' };
    }
    if (password.length < 6) {
      return { ok: false, error: 'Mật khẩu phải có tối thiểu 6 ký tự.' };
    }

    const accounts = loadAccounts();
    if (accounts.some((acc) => acc.username.toLowerCase() === cleanUser)) {
      return { ok: false, error: 'Tên đăng nhập này đã tồn tại tại Học viện.' };
    }

    const newAccount: StoredAccount = {
      id: `acc-${Date.now()}`,
      username: cleanUser,
      password,
      displayName: cleanName,
      role,
      gradeTier,
      gold: 300,
      stars: 0,
      level: 1,
      createdAt: new Date().toISOString(),
    };

    const updated = [...accounts, newAccount];
    saveAccounts(updated);
    void syncAccountsWithServer();
    const { password: _pwd, ...profile } = newAccount;
    localStorage.setItem(SESSION_KEY, JSON.stringify(profile));
    set({ user: profile });
    return { ok: true };
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
    setAuthToken(null);
    set({ user: null });
  },
}));

export { loadSession };
