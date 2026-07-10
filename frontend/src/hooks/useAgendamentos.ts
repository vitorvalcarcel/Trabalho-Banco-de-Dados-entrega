import { Agendamento, AgendamentoCreate } from '../types';

export function useAgendamentos(status?: string): {
  agendamentos: Agendamento[];
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
} {
  /*
    Objetivo: Hook que usa React Query para buscar agendamentos do usuário logado.
    Lógica: useQuery(['agendamentos', status], () => agendamento.service.listarMeusAgendamentos(status)).
  */
  return { agendamentos: [], isLoading: false, error: null, refetch: () => {} };
}

export function useSolicitarAgendamento(): {
  mutate: (dados: any) => void;
  isLoading: boolean;
} {
  /*
    Objetivo: Hook que usa useMutation do React Query para solicitar um agendamento.
    Lógica: Em onSuccess, invalida a query 'agendamentos' e exibe toast de sucesso.
  */
  return { mutate: () => {}, isLoading: false };
}
