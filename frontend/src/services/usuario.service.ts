import { Usuario, UsuarioUpdate } from '../types';
import { api } from './api';

export async function getMeuPerfil(): Promise<Usuario> {
  const response = await api.get('/usuarios/me');
  const data = response.data;
  return {
    id: data.id,
    nome: data.nome,
    email: data.email,
    papel: data.papel,
    tem_foto: data.tem_foto,
  };
}

export async function atualizarPerfil(dados: UsuarioUpdate): Promise<Usuario> {
  const response = await api.patch('/usuarios/me', dados);
  return response.data;
}

export async function uploadFotoPerfil(arquivo: File): Promise<Usuario> {
  const formData = new FormData();
  formData.append('arquivo', arquivo);
  const response = await api.post('/usuarios/me/foto', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
}

export function getFotoPerfilUrl(usuarioId: string): string {
  const baseURL = api.defaults.baseURL || 'http://localhost:8000/api/v1';
  return `${baseURL}/usuarios/${usuarioId}/foto`;
}
