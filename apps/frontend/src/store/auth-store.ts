import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'admin' | 'manager' | 'cashier' | 'inventory';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar?: string;
  businessType: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
}

const demoUsers: Record<string, { password: string; user: User }> = {
  'admin@novapoint.com': {
    password: 'admin123',
    user: {
      id: '1',
      email: 'admin@novapoint.com',
      name: 'Administrador',
      role: 'admin',
      businessType: 'grocery',
    },
  },
  'cajero@novapoint.com': {
    password: 'cajero123',
    user: {
      id: '2',
      email: 'cajero@novapoint.com',
      name: 'Juan Pérez',
      role: 'cashier',
      businessType: 'grocery',
    },
  },
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: async (email: string, password: string) => {
        await new Promise((resolve) => setTimeout(resolve, 500));

        const demoUser = demoUsers[email];
        if (demoUser && demoUser.password === password) {
          set({
            user: demoUser.user,
            token: 'demo-token-' + Date.now(),
            isAuthenticated: true,
          });
          return;
        }

        throw new Error('Credenciales inválidas');
      },

      logout: () => {
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },

      updateUser: (userData) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        }));
      },
    }),
    {
      name: 'novapoint-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
