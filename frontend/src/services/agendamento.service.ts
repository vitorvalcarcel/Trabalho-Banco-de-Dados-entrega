import { Agendamento, AgendamentoCreate } from '../types';
import { api } from './api';

export async function solicitarAgendamento(dados: AgendamentoCreate): Promise<Agendamento> {
  const response = await api.post('/agendamentos/', dados);
  return response.data;
}

export async function listarMeusAgendamentos(status?: string): Promise<Agendamento[]> {
  const params: Record<string, string> = {};
  if (status) params.status = status;
  const response = await api.get('/agendamentos/meus', { params });
  return response.data;
}

export async function listarSolicitacoesRecebidas(status?: string): Promise<Agendamento[]> {
  const params: Record<string, string> = {};
  if (status) params.status = status;
  const response = await api.get('/agendamentos/recebidos', { params });
  return response.data;
}

export async function responderAgendamento(id: string, acao: 'CONFIRMAR' | 'RECUSAR', mensagem?: string): Promise<Agendamento> {
  const response = await api.post(`/agendamentos/${id}/responder`, { acao, mensagem });
  return response.data;
}

export async function confirmarAgendamento(id: string, mensagem?: string): Promise<Agendamento> {
  return responderAgendamento(id, 'CONFIRMAR', mensagem);
}

export async function recusarAgendamento(id: string, mensagem?: string): Promise<Agendamento> {
  return responderAgendamento(id, 'RECUSAR', mensagem);
}

export async function cancelarAgendamento(id: string): Promise<void> {
  await api.delete(`/agendamentos/${id}`);
}
