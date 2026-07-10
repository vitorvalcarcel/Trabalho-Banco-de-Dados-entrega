import { PerguntaForum, RespostaForum } from '../types/forum.types';
import { api } from './api';

export async function listarTopicos(disciplinaId: string, params?: {
  semestre_id?: string;
  tag_id?: string;
  apenas_nao_resolvidas?: boolean;
  skip?: number;
  limit?: number;
}): Promise<{ items: PerguntaForum[]; total: number }> {
  const response = await api.get(`/forum/disciplinas/${disciplinaId}/perguntas`, { params });
  return response.data;
}

export async function getTopico(topicoId: string): Promise<PerguntaForum> {
  const response = await api.get(`/forum/perguntas/${topicoId}`);
  return response.data;
}

export async function criarTopico(dados: {
  disciplina_id: string;
  titulo: string;
  conteudo: string;
  semestre_id?: string;
  tag_ids?: string[];
}): Promise<PerguntaForum> {
  const response = await api.post('/forum/perguntas', dados);
  return response.data;
}

export async function marcarResolvida(topicoId: string): Promise<PerguntaForum> {
  const response = await api.patch(`/forum/perguntas/${topicoId}/resolver`);
  return response.data;
}

export async function deletarTopico(topicoId: string): Promise<void> {
  await api.delete(`/forum/perguntas/${topicoId}`);
}

export async function criarResposta(topicoId: string, conteudo: string): Promise<RespostaForum> {
  const response = await api.post(`/forum/perguntas/${topicoId}/respostas`, { conteudo });
  return response.data;
}

export async function aceitarResposta(respostaId: string): Promise<RespostaForum> {
  const response = await api.patch(`/forum/respostas/${respostaId}/aceitar`);
  return response.data;
}

export async function deletarResposta(respostaId: string): Promise<void> {
  await api.delete(`/forum/respostas/${respostaId}`);
}
