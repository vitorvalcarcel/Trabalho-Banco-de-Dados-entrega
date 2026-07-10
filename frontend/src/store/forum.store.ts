import { create } from 'zustand';

interface ForumState {
  filtros: {
    semestreId?: string;
    tagId?: string;
    apenasNaoResolvidas: boolean;
  };
  pagina: number;
  setFiltros: (filtros: any) => void;
  setPagina: (pagina: number) => void;
  resetFiltros: () => void;
}

export const useForumStore = create<ForumState>((set) => ({
  filtros: {
    apenasNaoResolvidas: false,
  },
  pagina: 1,
  setFiltros: (filtros) => set((state) => ({ filtros: { ...state.filtros, ...filtros } })),
  setPagina: (pagina) => set({ pagina }),
  resetFiltros: () => set({ filtros: { apenasNaoResolvidas: false }, pagina: 1 }),
}));

