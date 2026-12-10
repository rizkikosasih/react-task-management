import { create } from 'zustand'
import type { User } from '@/types/auth'

interface AuthState {
  user: User | null
  token: string | null
  isHydrated: boolean
  setAuth: (user: User, token: string) => void
  setToken: (token: string) => void
  setUser: (user: User) => void
  setHydrated: (hydrated: boolean) => void
  clearAuth: () => void
  isAdmin: () => boolean
}

const initialToken = localStorage.getItem('auth_token')

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: initialToken,
  isHydrated: !initialToken,
  setAuth: (user, token) => {
    localStorage.setItem('auth_token', token)
    set({ user, token, isHydrated: true })
  },
  setToken: (token) => {
    localStorage.setItem('auth_token', token)
    set({ token, isHydrated: false })
  },
  setUser: (user) => {
    set({ user, isHydrated: true })
  },
  setHydrated: (isHydrated) => {
    set({ isHydrated })
  },
  clearAuth: () => {
    localStorage.removeItem('auth_token')
    set({ user: null, token: null, isHydrated: true })
  },
  isAdmin: () => {
    const roles = get().user?.roles || []
    return roles.includes('admin')
  },
}))
