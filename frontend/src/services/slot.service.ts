import { api } from './api';

export async function listarHorariosDisponiveis(ofertaId?: string): Promise<any[]> {
  const response = await api.get('/slots/', { params: { oferta_id: ofertaId || undefined } });
  return response.data;
}

export async function criarSlot(dados: {
  oferta_monitoria_id: string;
  data_hora_inicio: string;
  data_hora_fim: string;
  local_atendimento?: string;
}): Promise<any> {
  const response = await api.post('/slots/', dados);
  return response.data;
}

export async function deletarSlot(slotId: string): Promise<void> {
  await api.delete(`/slots/${slotId}`);
}
