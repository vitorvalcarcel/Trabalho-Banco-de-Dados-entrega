import { useAuthStore } from '../store/auth.store';

export function useAuth() {
  /*
    Objetivo: Hook que retorna o estado de autenticação do store e flags computadas de papel.
    Retorno: Estado completo do auth.store + isProfessor, isMonitor, isAdmin, isAluno calculados a partir do papel do usuário.
  */
  const store = useAuthStore();
  const isProfessor = store.usuario?.papel === 'PROFESSOR';
  const isMonitor = store.usuario?.papel === 'MONITOR';
  const isAdmin = store.usuario?.papel === 'ADMIN';
  const isAluno = store.usuario?.papel === 'ALUNO';

  return {
    ...store,
    isProfessor,
    isMonitor,
    isAdmin,
    isAluno,
  };
}

