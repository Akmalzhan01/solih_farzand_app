import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User, Lang } from '@/types'

interface AuthState {
  user: User | null
  token: string | null
  lang: Lang
  setAuth: (user: User, token: string) => void
  setLang: (lang: Lang) => void
  addXp: (amount: number) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      lang: 'uz',
      setAuth: (user, token) => {
        localStorage.setItem('client_token', token)
        set({ user, token, lang: user.language })
      },
      setLang: (lang) => set({ lang }),
      addXp: (amount) => set(state => ({
        user: state.user ? { ...state.user, xp: state.user.xp + amount } : state.user,
      })),
      logout: () => {
        localStorage.removeItem('client_token')
        set({ user: null, token: null })
      },
    }),
    { name: 'client-auth', partialize: (s) => ({ user: s.user, token: s.token, lang: s.lang }) }
  )
)
