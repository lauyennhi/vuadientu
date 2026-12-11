import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { supabase } from '../lib/supabase'

const SESSION_KEY = 'wta-author-session-v1'
const PASSCODE_KEY = 'wta-author-passcode-v1'
export const DEFAULT_AUTHOR_PASSCODE = 'awake2026'

interface AuthContextValue {
  isAuthor: boolean
  loginModalOpen: boolean
  openLoginModal: () => void
  closeLoginModal: () => void
  login: (passcode: string) => boolean
  logout: () => void
  updatePasscode: (currentPasscode: string, nextPasscode: string) => boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

function readStoredPasscode(): string {
  if (typeof window === 'undefined') return DEFAULT_AUTHOR_PASSCODE
  try {
    return window.localStorage.getItem(PASSCODE_KEY) || DEFAULT_AUTHOR_PASSCODE
  } catch {
    return DEFAULT_AUTHOR_PASSCODE
  }
}

function readInitialSession(): boolean {
  if (typeof window === 'undefined') return false
  try {
    return window.localStorage.getItem(SESSION_KEY) === 'true'
  } catch {
    return false
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthor, setIsAuthor] = useState<boolean>(readInitialSession)
  const [loginModalOpen, setLoginModalOpen] = useState(false)

  // Sync author passcode from Supabase site_settings if configured
  useEffect(() => {
    if (!supabase) return
    let active = true
    supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'author_passcode')
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active || error || !data?.value) return
        try {
          window.localStorage.setItem(PASSCODE_KEY, String(data.value))
        } catch {
          // Ignore storage restrictions
        }
      })
    return () => {
      active = false
    }
  }, [])

  const openLoginModal = useCallback(() => {
    setLoginModalOpen(true)
  }, [])

  const closeLoginModal = useCallback(() => {
    setLoginModalOpen(false)
  }, [])

  const login = useCallback((passcode: string): boolean => {
    const expected = readStoredPasscode()
    if (passcode.trim() === expected) {
      setIsAuthor(true)
      try {
        window.localStorage.setItem(SESSION_KEY, 'true')
      } catch {
        // Ignore storage restrictions
      }
      return true
    }
    return false
  }, [])

  const logout = useCallback(() => {
    setIsAuthor(false)
    try {
      window.localStorage.removeItem(SESSION_KEY)
    } catch {
      // Ignore storage restrictions
    }
  }, [])

  const updatePasscode = useCallback(
    (currentPasscode: string, nextPasscode: string): boolean => {
      const expected = readStoredPasscode()
      const cleanNext = nextPasscode.trim()
      if (currentPasscode.trim() !== expected || cleanNext.length < 4) {
        return false
      }
      try {
        window.localStorage.setItem(PASSCODE_KEY, cleanNext)
      } catch {
        // Ignore storage restrictions
      }
      if (supabase) {
        void supabase
          .from('site_settings')
          .upsert(
            {
              key: 'author_passcode',
              value: cleanNext,
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'key' }
          )
      }
      return true
    },
    []
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      isAuthor,
      loginModalOpen,
      openLoginModal,
      closeLoginModal,
      login,
      logout,
      updatePasscode,
    }),
    [
      isAuthor,
      loginModalOpen,
      openLoginModal,
      closeLoginModal,
      login,
      logout,
      updatePasscode,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}
