// useCalendario — stub atualizado com tipos do BD real
import { EntradaCalendario } from '../components/calendario/CalendarioSemanal';

export function useCalendario(disciplinaId?: string): {
  entradas: EntradaCalendario[];
  isLoading: boolean;
  filtros: any;
  setFiltros: (filtros: any) => void;
} {
  // Stub: quando o backend estiver pronto, implementar com React Query
  return { entradas: [], isLoading: false, filtros: {}, setFiltros: () => {} };
}
