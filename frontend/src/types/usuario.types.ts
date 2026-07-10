// Types do Usuário
// NOTA: O campo 'papel' é mantido para compatibilidade com o auth.store e o mock de login
// No BD real a coluna se chama 'tipo', mas aqui usamos 'papel' internamente
export type PapelUsuario = 'ALUNO' | 'PROFESSOR' | 'MONITOR' | 'ADMIN';

// Representa o usuário logado (compatível com o auth.store)
export interface Usuario {
  id: string;
  nome: string;
  email: string;
  papel: PapelUsuario; // equivale à coluna 'tipo' no BD
  tem_foto: boolean;
}

// Especialização: Aluno (BD: tabela ALUNO)
export interface Aluno extends Usuario {
  matricula: string;
  semestre_ingresso?: number;
}

// Especialização: Professor (BD: tabela PROFESSOR)
export interface Professor extends Usuario {
  siape: string;
}

// Especialização: Monitor (BD: tabela MONITOR — sem campos extras)
export type Monitor = Usuario;

// Para o formulário de criação de usuário
export interface UsuarioCreate {
  nome: string;
  email: string;
  senha: string;
  papel: PapelUsuario;
  matricula?: string;
  semestre_ingresso?: number;
  siape?: string;
}

export interface UsuarioUpdate {
  nome?: string;
}
