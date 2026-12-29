import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

/**
 * True when both public Supabase settings exist. The app shows a setup page
 * when this is false instead of crashing on an unconfigured client.
 */
export const isSupabaseConfigured = Boolean(url && anonKey)

export const supabaseUrlMissing = !url
export const supabaseKeyMissing = !anonKey

/**
 * Supabase client, or null when the environment is not configured.
 * Only the public anon key is used here. Row Level Security protects data.
 */
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(url as string, anonKey as string, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.',
    )
  }
  return supabase
}
