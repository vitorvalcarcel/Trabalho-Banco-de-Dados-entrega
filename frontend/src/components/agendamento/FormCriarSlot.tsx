import { useState } from 'react';

interface FormCriarSlotProps {
  onSubmit: (inicio: string, fim: string) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function FormCriarSlot({ onSubmit, onCancel, isLoading }: FormCriarSlotProps): JSX.Element {
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dataInicio || !dataFim) return;
    onSubmit(dataInicio, dataFim);
  };

  return (
    <div className="glass-card fade-in" style={{ padding: '2rem' }}>
      <h3 style={{ margin: '0 0 1.5rem 0', color: 'var(--text-main)', fontSize: '1.4rem' }}>
        Disponibilizar Novo Horário (Slot)
      </h3>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-main)', fontWeight: 500 }}>
            Início <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <input 
            type="datetime-local" 
            value={dataInicio}
            onChange={e => setDataInicio(e.target.value)}
            required
            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)', color: '#fff' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-main)', fontWeight: 500 }}>
            Fim <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <input 
            type="datetime-local" 
            value={dataFim}
            onChange={e => setDataFim(e.target.value)}
            required
            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)', color: '#fff' }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
          <button type="button" className="btn-outline" onClick={onCancel} disabled={isLoading}>Cancelar</button>
          <button type="submit" className="btn-premium" disabled={isLoading || !dataInicio || !dataFim}>
            {isLoading ? 'Criando...' : 'Disponibilizar Slot'}
          </button>
        </div>
      </form>
    </div>
  );
}
