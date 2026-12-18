import { createClient } from '@supabase/supabase-js';

// Only the PUBLIC (anon / publishable) key belongs in the frontend.
// Security comes from Row Level Security in the database, not from hiding this key.
// Never put a service_role key in any VITE_* variable.
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(url && anonKey);

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
    })
  : null;
