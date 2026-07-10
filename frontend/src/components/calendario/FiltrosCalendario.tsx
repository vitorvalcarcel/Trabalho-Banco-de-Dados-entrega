// FiltrosCalendario alinhado ao BD real: filtra por Disciplina e Semestre
import { useState } from 'react';
import { Disciplina, Semestre } from '../../types/disciplina.types';

interface FiltrosCalendarioProps {
  disciplinas: Disciplina[];
  semestres: Semestre[];
  onChange?: (filtros: { disciplinaId?: string; semestreId?: string; apenasOnline?: boolean }) => void;
  onFiltrar?: (filtros: { disciplinaId?: string; semestreId?: string; apenasOnline?: boolean }) => void;
}

const SELECT_STYLE = {
  width: '100%', padding: '0.75rem', borderRadius: '8px',
  border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)', color: '#fff',
};

export function FiltrosCalendario({ disciplinas, semestres, onFiltrar, onChange }: FiltrosCalendarioProps): JSX.Element {
  const [disciplinaId, setDisciplinaId] = useState('');
  const [semestreId, setSemestreId] = useState('');
  const [apenasOnline, setApenasOnline] = useState(false);

  const handleApply = () => {
    const filters = {
      disciplinaId: disciplinaId || undefined,
      semestreId: semestreId || undefined,
      apenasOnline,
    };
    if (onFiltrar) onFiltrar(filters);
    if (onChange) onChange(filters);
  };

  return (
    <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'flex-end' }}>
      <div style={{ flex: '1 1 200px' }}>
        <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Disciplina</label>
        <select value={disciplinaId} onChange={e => setDisciplinaId(e.target.value)} style={SELECT_STYLE}>
          <option value="">Todas</option>
          {disciplinas.map(d => (
            <option key={d.id} value={d.id}>{d.nome}</option>
          ))}
        </select>
      </div>

      <div style={{ flex: '1 1 150px' }}>
        <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>Semestre</label>
        <select value={semestreId} onChange={e => setSemestreId(e.target.value)} style={SELECT_STYLE}>
          <option value="">Todos</option>
          {semestres.map(s => (
            <option key={s.id} value={s.id}>{s.sigla}</option>
          ))}
        </select>
      </div>

      <div style={{ flex: '0 0 auto', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <input
          type="checkbox"
          id="online-filter"
          checked={apenasOnline}
          onChange={e => setApenasOnline(e.target.checked)}
          style={{ accentColor: 'var(--accent-secondary)', width: '1rem', height: '1rem' }}
        />
        <label htmlFor="online-filter" style={{ color: 'var(--text-main)', fontSize: '0.9rem', cursor: 'pointer' }}>
          Apenas Online
        </label>
      </div>

      <button
        className="btn-premium"
        style={{ padding: '0.75rem 2rem' }}
        onClick={handleApply}
      >
        Filtrar
      </button>
    </div>
  );
}
