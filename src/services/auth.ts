import type { User } from '@supabase/supabase-js'
import { requireSupabase } from '@/lib/supabase'
import type { Profile } from '@/types'

export interface SignUpInput {
  full_name: string
  email: string
  password: string
}

export interface SignUpResult {
  /** True when Supabase requires the user to confirm the email first. */
  needsEmailConfirmation: boolean
}

export async function signUp(input: SignUpInput): Promise<SignUpResult> {
  const { data, error } = await requireSupabase().auth.signUp({
    email: input.email.trim(),
    password: input.password,
    options: {
      data: { full_name: input.full_name.trim() },
      emailRedirectTo: `${window.location.origin}/login`,
    },
  })
  if (error) throw error
  return { needsEmailConfirmation: !data.session }
}

export async function signIn(email: string, password: string): Promise<void> {
  const { error } = await requireSupabase().auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  if (error) throw error
}

export async function signOut(): Promise<void> {
  const { error } = await requireSupabase().auth.signOut()
  if (error) throw error
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await requireSupabase()
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return (data as Profile | null) ?? null
}

/**
 * Returns the profile row for the user. If the signup trigger did not create
 * one (for example for users added directly in the dashboard), create it.
 */
export async function getOrCreateProfile(user: User): Promise<Profile> {
  const existing = await fetchProfile(user.id)
  if (existing) return existing

  const fallback: Profile = {
    id: user.id,
    full_name: (user.user_metadata?.full_name as string | undefined)?.trim() || '',
    email: user.email ?? '',
    created_at: user.created_at ?? new Date().toISOString(),
  }

  const { data, error } = await requireSupabase()
    .from('profiles')
    .upsert(fallback, { onConflict: 'id' })
    .select('*')
    .single()
  if (error) throw error
  return data as Profile
}

export async function updateProfileName(userId: string, fullName: string): Promise<Profile> {
  const { data, error } = await requireSupabase()
    .from('profiles')
    .update({ full_name: fullName.trim() })
    .eq('id', userId)
    .select('*')
    .single()
  if (error) throw error
  return data as Profile
}

export async function requestPasswordReset(email: string): Promise<void> {
  const { error } = await requireSupabase().auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}/login`,
  })
  if (error) throw error
}
