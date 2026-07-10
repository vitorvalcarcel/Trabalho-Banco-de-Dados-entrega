// Types alinhados ao banco de dados real
// Tabela: LOCAL
export interface Local {
  id: string; // UUID
  predio?: string;
  sala?: string;
  e_online: boolean;
  link_online?: string;
}

// Tabela: OFERTA_MONITORIA (relaciona Monitor, Disciplina/Turma e Local)
export interface OfertaMonitoria {
  id: string; // UUID
  turma_id: string; // UUID
  monitor_id: string; // UUID
  local_id: string; // UUID
  local?: Local;
}

// Tabela: SLOT_AGENDAMENTO
export interface SlotAgendamento {
  id: string; // UUID
  oferta_monitoria_id: string; // UUID
  data_hora_inicio: string; // TIMESTAMPTZ
  data_hora_fim: string; // TIMESTAMPTZ
  disponivel: boolean;
  oferta_monitoria?: OfertaMonitoria;
}

export type StatusAgendamento = 'PENDENTE' | 'CONFIRMADO' | 'CANCELADO' | 'RECUSADO';

// Tabela: AGENDAMENTO
export interface Agendamento {
  id: string; // UUID
  slot_id: string; // UUID
  aluno_id: string; // UUID
  status: StatusAgendamento;
  assunto: string;
  mensagem_monitor?: string;
  solicitado_em?: string;
  respondido_em?: string;
  
  // Relações opcionais expandidas pelo backend
  slot?: SlotAgendamento;
  monitor?: { id: string; nome: string; email: string };
  aluno?: { id: string; nome: string; email: string; matricula: string };
}

export interface AgendamentoCreate {
  slot_id: string;
  aluno_id: string;
  assunto: string;
}
