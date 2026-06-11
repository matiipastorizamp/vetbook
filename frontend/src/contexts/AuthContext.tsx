import { createContext, useContext, useEffect, useState } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'
import type { Clinica } from '../types'

interface AuthContextType {
  session: Session | null
  user: User | null
  clinica: Clinica | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, nombre: string) => Promise<{ user: User | null; session: Session | null }>
  signOut: () => Promise<void>
  refreshClinica: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)
  const [clinica, setClinica] = useState<Clinica | null>(null)

  async function loadClinica(userId: string) {
    const { data } = await supabase
      .from('clinicas')
      .select('*, servicios(*)')
      .eq('owner_id', userId)
      .maybeSingle()
    setClinica(data as Clinica | null)
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      if (data.session?.user) {
        loadClinica(data.session.user.id).finally(() => setLoading(false))
      } else {
        setLoading(false)
      }
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session?.user) {
        loadClinica(session.user.id)
      } else {
        setClinica(null)
      }
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(error.message)
  }

  async function signUp(email: string, password: string, nombre: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nombre, rol: 'clinica' } },
    })
    if (error) throw new Error(error.message)
    return { user: data.user, session: data.session }
  }

  async function signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw new Error(error.message)
    setClinica(null)
  }

  async function refreshClinica() {
    if (session?.user) await loadClinica(session.user.id)
  }

  return (
    <AuthContext.Provider value={{
      session,
      user: session?.user ?? null,
      clinica,
      loading,
      signIn,
      signUp,
      signOut,
      refreshClinica,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
