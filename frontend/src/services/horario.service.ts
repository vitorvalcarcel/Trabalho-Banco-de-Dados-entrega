import { api } from './api';

export async function listarHorarios(disciplinaId: string): Promise<any[]> {
  const response = await api.get(`/horarios/disciplinas/${disciplinaId}`);
  return response.data;
}

export async function buscarHorariosPorDisciplina(disciplinaId: string): Promise<any[]> {
  const response = await api.get(`/horarios/disciplinas/${disciplinaId}`);
  return response.data;
}

export async function criarHorario(dados: any, ofertaId: string): Promise<any> {
  const response = await api.post('/horarios/', dados, { params: { oferta_id: ofertaId } });
  return response.data;
}

export async function deletarHorario(horarioId: string): Promise<void> {
  await api.delete(`/horarios/${horarioId}`);
}
