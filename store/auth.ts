import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Role = 'staff' | 'manager' | 'superadmin' | null;

interface AuthState {
  user: {
    id: string;
    name: string;
    role: Role;
    email: string;
    restaurantId?: string;
  } | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: async (email, password) => {
        // Mock authentication
        return new Promise((resolve) => {
          setTimeout(() => {
            if (email === 'admin@chopchop.africa' && password === 'admin') {
              set({
                user: { id: '0', name: 'Super Admin', role: 'superadmin', email },
                isAuthenticated: true,
              });
              resolve(true);
            } else if (email === 'manager@restaurant.ci' && password === 'manager') {
              set({
                user: { id: '1', name: 'Manager Resto', role: 'manager', email, restaurantId: 'r1' },
                isAuthenticated: true,
              });
              resolve(true);
            } else if (email === 'staff@restaurant.ci' && password === 'staff') {
              set({
                user: { id: '2', name: 'Staff Resto', role: 'staff', email, restaurantId: 'r1' },
                isAuthenticated: true,
              });
              resolve(true);
            } else {
              resolve(false);
            }
          }, 800);
        });
      },
      logout: () => set({ user: null, isAuthenticated: false }),
    }),
    {
      name: 'chopchop-auth',
    }
  )
);
