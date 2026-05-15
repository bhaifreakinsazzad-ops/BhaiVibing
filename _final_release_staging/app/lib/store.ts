// ============================================================
// DhandaBuzz — Lightweight in-memory + localStorage store
// Used when Supabase env vars are missing. Persists on web via
// localStorage; on native it lives for the session only.
// ============================================================

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const PREFIX = '@dhandabuzz_store__';

let memory: Record<string, string> = {};
let hydrated = Platform.OS === 'web';

function read(key: string): string | null {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
    try {
      return localStorage.getItem(PREFIX + key);
    } catch {
      return null;
    }
  }
  return memory[key] ?? null;
}
async function persistNative(key: string, value: string) {
  if (Platform.OS === 'web') return;
  try {
    await AsyncStorage.setItem(PREFIX + key, value);
  } catch {}
}

function write(key: string, value: string) {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(PREFIX + key, value);
      return;
    } catch {}
  }
  memory[key] = value;
  void persistNative(key, value);
}

export function getCollection<T = any>(key: string, fallback: T[] = []): T[] {
  const raw = read(key);
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

export function setCollection<T = any>(key: string, value: T[]): void {
  write(key, JSON.stringify(value));
}

export function pushItem<T = any>(key: string, item: T, fallback: T[] = []): T[] {
  const list = getCollection<T>(key, fallback);
  list.unshift(item);
  setCollection(key, list);
  return list;
}

export function updateCollectionItem<T extends { id?: string }>(
  key: string,
  id: string,
  updater: (item: T) => T,
  fallback: T[] = [],
): T[] {
  const list = getCollection<T>(key, fallback);
  const next = list.map((item) => (item?.id === id ? updater(item) : item));
  setCollection(key, next);
  return next;
}

export function removeCollectionItem<T extends { id?: string }>(key: string, id: string, fallback: T[] = []): T[] {
  const list = getCollection<T>(key, fallback);
  const next = list.filter((item) => item?.id !== id);
  setCollection(key, next);
  return next;
}

export function seedCollection<T = any>(key: string, seed: T[]): T[] {
  const existing = getCollection<T>(key, []);
  if (existing.length > 0) return existing;
  setCollection(key, seed);
  return seed;
}

export async function hydrateStore(): Promise<void> {
  if (Platform.OS === 'web') {
    hydrated = true;
    return;
  }
  if (hydrated) return;
  try {
    const keys = await AsyncStorage.getAllKeys();
    const storeKeys = keys.filter((key) => key.startsWith(PREFIX));
    const pairs = await AsyncStorage.multiGet(storeKeys);
    for (const [rawKey, value] of pairs) {
      if (!rawKey) continue;
      const key = rawKey.replace(PREFIX, '');
      if (typeof value === 'string') {
        memory[key] = value;
      }
    }
  } catch {
    // Keep going with empty memory fallback.
  } finally {
    hydrated = true;
  }
}

export function clearMemoryStore() {
  memory = {};
  hydrated = Platform.OS === 'web';
}

export function genId(prefix = 'ID'): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${ts}-${rand}`.toUpperCase();
}

export default function StoreRoute() {
  return null;
}
