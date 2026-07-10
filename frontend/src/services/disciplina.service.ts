import { Disciplina } from '../types';
import { api } from './api';

export async function listarDisciplinas(skip = 0, limit = 100): Promise<Disciplina[]> {
  const response = await api.get('/disciplinas/', { params: { skip, limit } });
  return response.data;
}

export async function buscarDisciplina(disciplinaId: string): Promise<Disciplina> {
  const response = await api.get(`/disciplinas/${disciplinaId}`);
  return response.data;
}
