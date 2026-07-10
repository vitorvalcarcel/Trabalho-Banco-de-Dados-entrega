// Types do Fórum alinhados ao banco de dados real
// Tabelas: pergunta_forum + resposta_forum

import { Semestre, Disciplina } from './disciplina.types';
import { Usuario } from './usuario.types';

export interface PerguntaForum {
  id: string; // UUID
  disciplina_id: string; // UUID
  autor_id: string; // UUID
  semestre_id?: string; // UUID
  titulo: string;
  conteudo: string;
  resolvida: boolean;
  views: number;
  created_at: string;
  updated_at: string;
  
  // Relações opcionais expandidas
  autor?: Usuario;
  disciplina?: Disciplina;
  semestre?: Semestre;
  total_respostas?: number;
}

export interface RespostaForum {
  id: string; // UUID
  pergunta_id: string; // UUID
  autor_id: string; // UUID
  conteudo: string;
  aceita: boolean;
  created_at: string;
  updated_at: string;
  
  // Relações opcionais
  autor?: Usuario;
}
