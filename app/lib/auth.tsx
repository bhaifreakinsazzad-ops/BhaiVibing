// ============================================================
// DhandaBuzz — Auth provider
// Tries Supabase auth-handler edge function first; if not
// configured or it fails, falls back to a local mock auth so
// the MVP always works.
// ============================================================

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase, supabaseConfigured } from './supabase';
import { clearMemoryStore, hydrateStore } from './store';

export type User = {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  plan: string;
  maals_balance: number;
  role: 'user' | 'admin' | string;
};

type AuthResult = { error?: string };

type AuthContextType = {
  user: User | null;
  token: string | null;
  loading: boolean;
  isAdmin: boolean;
  signup: (name: string, email: string, password: string, phone?: string) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);
const STORAGE_KEY = '@dhandabuzz_auth';
const MOCK_USERS_KEY = '@dhandabuzz_mock_users';
const ADMIN_EMAILS = ['admin@example.com', 'bhaifreakinstudio@gmail.com'];

function isAdminEmail(email: string) {
  return ADMIN_EMAILS.includes(email.toLowerCase());
}

async function getStoredItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
    } catch {
      return null;
    }
  }
  try {
    return await AsyncStorage.getItem(key);
  } catch {
    return null;
  }
}

async function setStoredItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
    } catch {}
    return;
  }
  try {
    await AsyncStorage.setItem(key, value);
  } catch {}
}

async function removeStoredItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
    } catch {}
    return;
  }
  try {
    await AsyncStorage.removeItem(key);
  } catch {}
}

// ----------------- mock auth (local-only) -----------------
type MockUserRecord = User & { password: string };

async function loadMockUsers(): Promise<MockUserRecord[]> {
  const raw = await getStoredItem(MOCK_USERS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}
async function saveMockUsers(users: MockUserRecord[]) {
  await setStoredItem(MOCK_USERS_KEY, JSON.stringify(users));
}

async function mockSignup(name: string, email: string, password: string, phone?: string): Promise<{ user?: User; token?: string; error?: string }> {
  const users = await loadMockUsers();
  if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return { error: 'এই ইমেইল দিয়ে অ্যাকাউন্ট আগে থেকেই আছে' };
  }
  const isAdmin = isAdminEmail(email);
  const user: MockUserRecord = {
    id: `u_${Date.now().toString(36)}`,
    name,
    email,
    phone: phone || null,
    plan: 'starter',
    maals_balance: 100,
    role: isAdmin ? 'admin' : 'user',
    password,
  };
  users.push(user);
  await saveMockUsers(users);
  const { password: _, ...clean } = user;
  return { user: clean, token: `mock_${user.id}` };
}

async function mockLogin(email: string, password: string): Promise<{ user?: User; token?: string; error?: string }> {
  const users = await loadMockUsers();
  const u = users.find((x) => x.email.toLowerCase() === email.toLowerCase());
  if (!u) {
    // Allow demo login with any email + password "demo1234"
    if (password === 'demo1234') {
      return mockSignup('Demo User', email, password);
    }
    return { error: 'ইমেইল খুঁজে পাওয়া যায়নি' };
  }
  if (u.password !== password) return { error: 'পাসওয়ার্ড মিলেনি' };
  const { password: _, ...clean } = u;
  return { user: clean, token: `mock_${u.id}` };
}

// ----------------- provider -----------------
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      await hydrateStore();
      const raw = await getStoredItem(STORAGE_KEY);
      if (raw && mounted) {
        try {
          const parsed = JSON.parse(raw);
          setUser(parsed.user);
          setToken(parsed.token);
        } catch {}
      }
      if (mounted) setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const persist = async (u: User, t: string) => {
    await setStoredItem(STORAGE_KEY, JSON.stringify({ user: u, token: t }));
  };

  const signup: AuthContextType['signup'] = async (name, email, password, phone) => {
    // Try Supabase function if configured
    if (supabaseConfigured && supabase?.functions?.invoke) {
      try {
        const { data, error } = await supabase.functions.invoke('auth-handler', {
          body: { action: 'signup', name, email, password, phone },
        });
        if (!error && data?.user && data?.token) {
          const { password_hash, ...clean } = data.user;
          if (isAdminEmail(email)) {
            (clean as User).role = 'admin';
          }
          setUser(clean);
          setToken(data.token);
          await persist(clean, data.token);
          return {};
        }
        if (data?.error) {
          // Fall through to mock so MVP still works
        }
      } catch {
        // network error → use mock
      }
    }
    const res = await mockSignup(name, email, password, phone);
    if (res.error) return { error: res.error };
    if (res.user && res.token) {
      setUser(res.user);
      setToken(res.token);
      await persist(res.user, res.token);
      return {};
    }
    return { error: 'অজানা ত্রুটি' };
  };

  const login: AuthContextType['login'] = async (email, password) => {
    if (supabaseConfigured && supabase?.functions?.invoke) {
      try {
        const { data, error } = await supabase.functions.invoke('auth-handler', {
          body: { action: 'login', email, password },
        });
        if (!error && data?.user && data?.token) {
          const nextUser = isAdminEmail(email) ? { ...data.user, role: 'admin' } : data.user;
          setUser(nextUser);
          setToken(data.token);
          await persist(nextUser, data.token);
          return {};
        }
      } catch {}
    }
    const res = await mockLogin(email, password);
    if (res.error) return { error: res.error };
    if (res.user && res.token) {
      setUser(res.user);
      setToken(res.token);
      await persist(res.user, res.token);
      return {};
    }
    return { error: 'অজানা ত্রুটি' };
  };

  const logout = async () => {
    setUser(null);
    setToken(null);
    await removeStoredItem(STORAGE_KEY);
    clearMemoryStore();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAdmin: user?.role === 'admin' || (user?.email ? isAdminEmail(user.email) : false),
        signup,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export default function AuthRoute() {
  return null;
}
