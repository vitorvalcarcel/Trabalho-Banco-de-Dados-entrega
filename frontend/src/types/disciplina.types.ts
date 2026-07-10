// Types alinhados ao banco de dados real

// Tabela: DEPARTAMENTO
export interface Departamento {
  id: string; // UUID
  nome: string;
}

// Tabela: CURSO
export interface Curso {
  id: string; // UUID
  nome: string;
  turno?: string;
  departamento_id: string; // UUID
  departamento?: Departamento;
}

// Tabela: DISCIPLINA
export interface Disciplina {
  id: string; // UUID
  nome: string;
  curso_id: string; // UUID
  curso?: Curso;
}

// Tabela: SEMESTRE_LETIVO
export interface Semestre {
  id: string; // UUID
  sigla: string; // ex: "2024.1"
  data_inicio: string;
  data_fim: string;
}

// Tabela: TURMA
export interface Turma {
  id: string; // UUID
  codigo: string;
  disciplina_id: string; // UUID
  semestre_id: string; // UUID
  disciplina?: Disciplina;
  semestre?: Semestre;
  // Relações extras retornadas pelo backend
  monitors?: MonitorDaTurma[];
}

// Representa um monitor vinculado a uma turma
export interface MonitorDaTurma {
  id: string; // UUID (id do usuário)
  nome: string;
  email: string;
  ofertas_monitoria?: import('./agendamento.types').OfertaMonitoria[];
}
