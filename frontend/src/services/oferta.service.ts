import { api } from './api';

export async function listarOfertas(): Promise<any[]> {
  const response = await api.get('/ofertas-monitoria/');
  return response.data;
}
