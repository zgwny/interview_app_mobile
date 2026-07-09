import { Platform } from 'react-native';
import { create } from 'zustand';
import type { UserInfo } from '../api/auth';

// ── 统一存储工具：Web 用 localStorage，原生用 SecureStore ──────────
async function saveItem(key: string, value: string) {
  if (Platform.OS === 'web') {
    localStorage.setItem(key, value);
  } else {
    const SecureStore = await import('expo-secure-store');
    await SecureStore.setItemAsync(key, value);
  }
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return localStorage.getItem(key);
  }
  const SecureStore = await import('expo-secure-store');
  return SecureStore.getItemAsync(key);
}

async function removeItem(key: string) {
  if (Platform.OS === 'web') {
    localStorage.removeItem(key);
  } else {
    const SecureStore = await import('expo-secure-store');
    await SecureStore.deleteItemAsync(key);
  }
}

// ── Auth Store ─────────────────────────────────────────────────────
interface AuthState {
  token:    string | null;
  user:     UserInfo | null;
  hydrated: boolean;
  setAuth:  (token: string, user: UserInfo) => Promise<void>;
  logout:   () => Promise<void>;
  hydrate:  () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token:    null,
  user:     null,
  hydrated: false,

  setAuth: async (token, user) => {
    await saveItem('token', token);
    await saveItem('user', JSON.stringify(user));
    set({ token, user });
  },

  logout: async () => {
    await removeItem('token');
    await removeItem('user');
    set({ token: null, user: null });
  },

  hydrate: async () => {
    try {
      const token   = await getItem('token');
      const userStr = await getItem('user');
      const user    = userStr ? (JSON.parse(userStr) as UserInfo) : null;
      set({ token, user, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },
}));
