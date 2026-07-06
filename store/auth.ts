import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Role = 'CLIENT' | 'STAFF' | 'MANAGER' | 'SUPERADMIN' | null;

interface AuthState {
  user: {
    id: string;
    firstName: string;
    lastName: string;
    role: Role;
    email: string;
    avatarUrl?: string;
  } | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: any) => Promise<boolean>;
  logout: () => void;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://chopchopapi.isroot.in';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      _hasHydrated: false,
      setHasHydrated: (state) => set({ _hasHydrated: state }),

      login: async (email, password) => {
        try {
          const res = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ identifier: email, password }),
          });

          if (!res.ok) return false;

          const data = await res.json();
          set({
            user: data.user,
            accessToken: data.accessToken,
            isAuthenticated: true,
          });
          return true;
        } catch (error) {
          console.error('Login error:', error);
          return false;
        }
      },

      register: async (data) => {
        try {
          const res = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
          });

          return res.ok;
        } catch (error) {
          console.error('Register error:', error);
          return false;
        }
      },

      logout: () => set({ user: null, accessToken: null, isAuthenticated: false }),
    }),
    {
      name: 'chopchop-auth',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      }
    }
  )
);
