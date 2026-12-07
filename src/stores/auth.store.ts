import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type { AuthSession, AuthUser } from '../types/auth'

interface AuthState {
  session: AuthSession | null
  validated: boolean
  setSession: (session: AuthSession) => void
  setUser: (token: string, user: AuthUser) => void
  clearSession: (token: string) => void
}

export function isSessionExpired(expiresAt: string) {
  const expiration = Date.parse(expiresAt)
  return !Number.isFinite(expiration) || expiration <= Date.now()
}

export const useAuthStore = create<AuthState>()(persist(
  (set, get) => ({
    session: null,
    validated: false,
    setSession: (session) => set({ session, validated: true }),
    setUser: (token, user) => {
      const { session } = get()
      if (session?.token === token) set({ session: { ...session, user }, validated: true })
    },
    clearSession: (token) => {
      if (get().session?.token === token) set({ session: null, validated: false })
    },
  }),
  {
    name: 'decameron-session',
    storage: createJSONStorage(() => sessionStorage),
    partialize: ({ session }) => ({ session }),
    merge: (persisted, current) => ({
      ...current,
      session: (persisted as Pick<AuthState, 'session'> | undefined)?.session ?? null,
    }),
  },
))
