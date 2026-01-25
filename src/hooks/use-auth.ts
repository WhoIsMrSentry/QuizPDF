import { create } from 'zustand'

interface User {
    id: string
    email: string
    name: string | null
    role: 'ADMIN' | 'TEACHER' | 'STUDENT'
}

interface AuthState {
    user: User | null
    loading: boolean
    setUser: (user: User | null) => void
    fetchUser: () => Promise<void>
}

export const useAuth = create<AuthState>((set) => ({
    user: null,
    loading: true,
    setUser: (user) => set({ user, loading: false }),
    fetchUser: async () => {
        try {
            const res = await fetch('/api/auth/me')
            if (res.ok) {
                const user = await res.json()
                set({ user, loading: false })
            } else {
                set({ user: null, loading: false })
            }
        } catch (error) {
            set({ user: null, loading: false })
        }
    }
}))
