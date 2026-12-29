import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import {
  fetchProfile,
  getOrCreateProfile,
  signIn as signInRequest,
  signOut as signOutRequest,
  signUp as signUpRequest,
  updateProfileName,
  type SignUpInput,
  type SignUpResult,
} from '@/services/auth'
import type { Profile } from '@/types'

interface AuthContextValue {
  user: User | null
  profile: Profile | null
  loading: boolean
  configured: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (input: SignUpInput) => Promise<SignUpResult>
  signOut: () => Promise<void>
  updateName: (name: string) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function fallbackProfile(user: User): Profile {
  return {
    id: user.id,
    full_name: (user.user_metadata?.full_name as string | undefined)?.trim() || '',
    email: user.email ?? '',
    created_at: user.created_at ?? new Date().toISOString(),
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  const loadProfile = useCallback(async (nextUser: User) => {
    try {
      const nextProfile = await getOrCreateProfile(nextUser)
      setProfile(nextProfile)
    } catch (error) {
      console.warn('Could not load profile:', error)
      setProfile(fallbackProfile(nextUser))
    }
  }, [])

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let active = true

    supabase.auth
      .getSession()
      .then(({ data }: { data: { session: Session | null } }) => {
        if (!active) return
        const sessionUser = data.session?.user ?? null
        setUser(sessionUser)
        setLoading(false)
        if (sessionUser) void loadProfile(sessionUser)
      })
      .catch(() => {
        if (active) setLoading(false)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return
      const nextUser = session?.user ?? null
      setUser(nextUser)
      setLoading(false)
      if (nextUser) {
        void loadProfile(nextUser)
      } else {
        setProfile(null)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [loadProfile])

  const signIn = useCallback(async (email: string, password: string) => {
    await signInRequest(email, password)
  }, [])

  const signUp = useCallback(async (input: SignUpInput) => {
    return signUpRequest(input)
  }, [])

  const signOut = useCallback(async () => {
    await signOutRequest()
    setUser(null)
    setProfile(null)
  }, [])

  const updateName = useCallback(
    async (name: string) => {
      if (!user) return
      const nextProfile = await updateProfileName(user.id, name)
      setProfile(nextProfile)
    },
    [user],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      configured: isSupabaseConfigured,
      signIn,
      signUp,
      signOut,
      updateName,
    }),
    [user, profile, loading, signIn, signUp, signOut, updateName],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}

/** Re-exported so other modules can check the configured flag without a provider. */
export { fetchProfile }
