import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Role = 'CLIENT' | 'STAFF' | 'MANAGER' | 'SUPERADMIN' | 'DRIVER' | null;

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
  refreshToken: string | null;
  isAuthenticated: boolean;
  authError: string | null;
  clearAuthError: () => void;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: any) => Promise<boolean>;
  logout: () => void;
  refreshAccessToken: () => Promise<boolean>;
  _hasHydrated: boolean;
  setHasHydrated: (state: boolean) => void;
}

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://chopchop-api-t158.onrender.com';

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      authError: null,
      clearAuthError: () => set({ authError: null }),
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
            refreshToken: data.refreshToken,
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

          if (!res.ok) {
            const errJson = await res.json().catch(() => ({}));
            const message = errJson?.message || 'Erreur lors de l\'inscription';
            const formatted = Array.isArray(message) ? message.join(', ') : message;
            useAuthStore.setState({ authError: formatted });
            return false;
          }

          useAuthStore.setState({ authError: null });
          return true;
        } catch (error: any) {
          console.error('Register error:', error);
          useAuthStore.setState({ authError: error?.message || 'Erreur réseau de connexion au serveur' });
          return false;
        }
      },

      logout: () => set({ user: null, accessToken: null, refreshToken: null, isAuthenticated: false }),

      refreshAccessToken: async () => {
        const { refreshToken } = useAuthStore.getState();
        if (!refreshToken) return false;

        try {
          const res = await fetch(`${API_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          });

          if (!res.ok) return false;

          const data = await res.json();
          set({
            accessToken: data.accessToken,
            refreshToken: data.refreshToken,
          });
          return true;
        } catch (error) {
          console.error('Refresh token error:', error);
          return false;
        }
      },
    }),
    {
      name: 'chopchop-auth',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      }
    }
  )
);
