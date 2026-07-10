import { create } from 'zustand';
import { Usuario } from '../types';
import * as authService from '../services/auth.service';
import * as usuarioService from '../services/usuario.service';

interface AuthState {
  usuario: Usuario | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, senha: string) => Promise<void>;
  logout: () => void;
  setUsuario: (usuario: Usuario) => void;
  inicializarAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  usuario: null,
  isAuthenticated: false,
  isLoading: true,
  login: async (email, senha) => {
    set({ isLoading: true });
    try {
      const data = await authService.login(email, senha);
      const usuario: Usuario = {
        id: String(data.usuario.id),
        nome: data.usuario.nome,
        email: data.usuario.email,
        papel: data.usuario.papel,
        tem_foto: data.usuario.tem_foto,
      };
      set({ usuario, isAuthenticated: true, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },
  logout: () => {
    authService.logout();
    set({ usuario: null, isAuthenticated: false });
  },
  setUsuario: (usuario) => set({ usuario, isAuthenticated: true }),
  inicializarAuth: async () => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      set({ isLoading: false });
      return;
    }

    try {
      const usuario = await usuarioService.getMeuPerfil();
      set({ usuario, isAuthenticated: true, isLoading: false });
    } catch (error) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      set({ usuario: null, isAuthenticated: false, isLoading: false });
    }
  },
}));

