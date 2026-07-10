// useForum — stub atualizado com tipos do BD real (pergunta_forum + resposta_forum)
import { PerguntaForum, RespostaForum } from '../types/forum.types';

export function useTopicos(disciplinaId?: string): {
  topicos: PerguntaForum[];
  isLoading: boolean;
  refetch: () => void;
} {
  // Stub: implementar com React Query quando backend estiver pronto
  return { topicos: [], isLoading: false, refetch: () => {} };
}

export function useDetalhesTopico(topicoId: string): {
  topico: PerguntaForum | null;
  mensagens: RespostaForum[];
  isLoading: boolean;
  refetch: () => void;
} {
  return { topico: null, mensagens: [], isLoading: false, refetch: () => {} };
}

export function useCriarTopico(): {
  mutate: (dados: any) => void;
  isLoading: boolean;
} {
  return { mutate: () => {}, isLoading: false };
}

export function useCriarMensagem(topicoId: string): {
  mutate: (corpo: string, idMensagemPai?: string) => void;
  isLoading: boolean;
} {
  return { mutate: () => {}, isLoading: false };
}
