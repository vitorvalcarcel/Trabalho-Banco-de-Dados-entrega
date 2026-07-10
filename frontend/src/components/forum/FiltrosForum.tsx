import { useState } from 'react';

interface FiltrosForumProps {
  onSearch: (busca: string) => void;
}

export function FiltrosForum({ onSearch }: FiltrosForumProps): JSX.Element {
  const [busca, setBusca] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch(busca);
  };

  return (
    <div className="glass-card" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '1rem', width: '100%' }}>
        <div style={{ flex: 1 }}>
          <label style={{ display: 'block', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Pesquisar no Fórum</label>
          <input 
            type="text" 
            placeholder="Buscar por título, conteúdo ou tags..." 
            value={busca}
            onChange={e => setBusca(e.target.value)}
            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)', color: '#fff' }}
          />
        </div>
        <button type="submit" className="btn-premium" style={{ padding: '0.75rem 2rem' }}>
          Buscar
        </button>
      </form>
    </div>
  );
}
