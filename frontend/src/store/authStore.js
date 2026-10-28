import { create } from "zustand"

// ── helpers ──────────────────────────────────────────────────
const STORAGE_TOKEN = "spmsdg_token"
const STORAGE_USER  = "spmsdg_user"

function loadUser() {
  try {
    const raw = localStorage.getItem(STORAGE_USER)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

// ── Store ─────────────────────────────────────────────────────
export const useAuthStore = create((set, get) => ({
  user:            loadUser(),
  token:           localStorage.getItem(STORAGE_TOKEN),
  isAuthenticated: !!localStorage.getItem(STORAGE_TOKEN),

  login: (token, user) => {
    localStorage.setItem(STORAGE_TOKEN, token)
    localStorage.setItem(STORAGE_USER, JSON.stringify(user))
    set({ token, user, isAuthenticated: true })
  },

  logout: () => {
    localStorage.removeItem(STORAGE_TOKEN)
    localStorage.removeItem(STORAGE_USER)
    set({ token: null, user: null, isAuthenticated: false })
  },

  // Update user data in memory AND storage (e.g. after profile edit)
  updateUser: (partial) => {
    const updated = { ...get().user, ...partial }
    localStorage.setItem(STORAGE_USER, JSON.stringify(updated))
    set({ user: updated })
  },

  hasRole: (allowedRoles) => {
    const user = get().user
    if (!user || !user.role) return false
    // Admin always has full access
    if (user.role === "admin") return true
    return allowedRoles.includes(user.role)
  },
}))
