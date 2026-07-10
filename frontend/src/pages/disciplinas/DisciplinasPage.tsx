import { useState, useMemo, useEffect } from 'react';
import { Disciplina } from '../../types/disciplina.types';
import { DisciplinaCard } from '../../components/disciplinas/DisciplinaCard';
import * as disciplinaService from '../../services/disciplina.service';
import toast from 'react-hot-toast';

export function DisciplinasPage(): JSX.Element {
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [busca, setBusca] = useState('');
  const [departamentoFiltro, setDepartamentoFiltro] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    disciplinaService.listarDisciplinas()
      .then(setDisciplinas)
      .catch(() => toast.error('Erro ao carregar disciplinas.'))
      .finally(() => setIsLoading(false));
  }, []);

  const departamentos = useMemo(() => {
    const map = new Map<string, string>();
    disciplinas.forEach(d => {
      if (d.curso?.departamento) {
        map.set(d.curso.departamento.id, d.curso.departamento.nome);
      }
    });
    return Array.from(map.entries()).map(([id, nome]) => ({ id, nome }));
  }, [disciplinas]);

  const disciplinasFiltradas = useMemo(() => {
    let resultado = [...disciplinas];
    if (busca.trim()) {
      const lower = busca.toLowerCase();
      resultado = resultado.filter(d =>
        d.nome.toLowerCase().includes(lower) ||
        d.curso?.nome.toLowerCase().includes(lower)
      );
    }
    if (departamentoFiltro) {
      resultado = resultado.filter(d =>
        d.curso?.departamento?.id === departamentoFiltro
      );
    }
    return resultado;
  }, [disciplinas, busca, departamentoFiltro]);

  return (
    <div style={{ padding: '2rem', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', margin: '0 0 0.5rem 0' }}>Disciplinas</h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>
          Veja todas as disciplinas com monitorias disponíveis na UnB.
        </p>
      </div>

      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div style={{ flex: '2 1 220px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Pesquisar</label>
          <input
            type="text"
            placeholder="Nome da disciplina ou curso..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)', color: '#fff' }}
          />
        </div>
        <div style={{ flex: '1 1 200px' }}>
          <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Departamento</label>
          <select
            value={departamentoFiltro}
            onChange={e => setDepartamentoFiltro(e.target.value)}
            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)', color: '#fff' }}
          >
            <option value="">Todos</option>
            {departamentos.map(d => (
              <option key={d.id} value={d.id}>{d.nome}</option>
            ))}
          </select>
        </div>
        <button
          className="btn-outline"
          style={{ padding: '0.75rem 1.5rem' }}
          onClick={() => { setBusca(''); setDepartamentoFiltro(''); }}
        >
          Limpar
        </button>
      </div>

      <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
        {isLoading ? 'Carregando...' : `${disciplinasFiltradas.length} disciplina${disciplinasFiltradas.length !== 1 ? 's' : ''} encontrada${disciplinasFiltradas.length !== 1 ? 's' : ''}`}
      </div>

      {isLoading ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Carregando disciplinas...
        </div>
      ) : disciplinasFiltradas.length === 0 ? (
        <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Nenhuma disciplina encontrada com os filtros selecionados.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {disciplinasFiltradas.map(d => (
            <DisciplinaCard key={d.id} disciplina={d} />
          ))}
        </div>
      )}
    </div>
  );
}
