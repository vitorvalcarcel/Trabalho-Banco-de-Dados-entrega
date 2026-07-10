import axios from 'axios';
import { api } from './api';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

export async function login(email: string, senha: string): Promise<any> {
  const response = await api.post('/auth/login', { email, senha });
  const data = response.data;

  localStorage.setItem('access_token', data.access_token);
  localStorage.setItem('refresh_token', data.refresh_token);

  return data;
}

export async function logout(): Promise<void> {
  try {
    await api.post('/auth/logout');
  } catch (error) {
  } finally {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    window.location.href = '/login';
  }
}

export async function refreshToken(): Promise<string> {
  const refresh_token = localStorage.getItem('refresh_token');
  if (!refresh_token) {
    throw new Error('No refresh token available');
  }

  const response = await axios.post(`${baseURL}/auth/refresh`, { refresh_token });
  const { access_token, refresh_token: new_refresh_token } = response.data;

  localStorage.setItem('access_token', access_token);
  if (new_refresh_token) {
    localStorage.setItem('refresh_token', new_refresh_token);
  }

  return access_token;
}
