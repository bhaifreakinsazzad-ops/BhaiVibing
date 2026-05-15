// ============================================================
// DhandaBuzz — Supabase client (safe / optional)
// Works without env vars: returns a typed stub so the app
// never crashes during signup/login when keys are missing.
// To enable real Supabase, set:
//   EXPO_PUBLIC_SUPABASE_URL
//   EXPO_PUBLIC_SUPABASE_ANON_KEY
// ============================================================

import { createClient, SupabaseClient } from '@supabase/supabase-js';

const env = (typeof process !== 'undefined' && (process.env as any)) || {};

const supabaseUrl: string = env.EXPO_PUBLIC_SUPABASE_URL || '';
const supabaseKey: string = env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

// True only when the developer has supplied their own keys.
export const supabaseConfigured: boolean = Boolean(
  env.EXPO_PUBLIC_SUPABASE_URL && env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

// Provide a no-op WebSocket shim during SSR/Node-20 build so realtime-js doesn't crash.
if (typeof (globalThis as any).WebSocket === 'undefined') {
  class NoopWS {
    onopen: any; onclose: any; onerror: any; onmessage: any;
    readyState = 3;
    send() {}
    close() {}
    addEventListener() {}
    removeEventListener() {}
  }
  (globalThis as any).WebSocket = NoopWS;
}

let _client: SupabaseClient | null = null;
try {
  if (supabaseConfigured) {
    _client = createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
  }
} catch (e) {
  // If client init fails (network/parse) we still want a stub.
  _client = null;
}

export const supabase: SupabaseClient = (_client as any) ?? ({} as SupabaseClient);

export default function SupabaseRoute() {
  return null;
}
