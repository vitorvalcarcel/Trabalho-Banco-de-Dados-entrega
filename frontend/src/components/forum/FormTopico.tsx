// FormTopico — formulário para criar um novo TOPICO_FORUM
import { useState } from 'react';
import { Disciplina } from '../../types/disciplina.types';

interface FormTopicoProps {
  disciplinas: Disciplina[];
  onSubmit: (titulo: string, idDisciplina: string) => void;
  onCancelar: () => void;
}

export function FormTopico({ disciplinas, onSubmit, onCancelar }: FormTopicoProps): JSX.Element {
  const [titulo, setTitulo] = useState('');
  const [idDisciplina, setIdDisciplina] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !idDisciplina) return;
    onSubmit(titulo, idDisciplina);
  };

  return (
    <div className="glass-card fade-in" style={{ padding: '2rem', marginBottom: '2rem' }}>
      <h3 style={{ margin: '0 0 1.5rem 0', color: 'var(--text-main)', fontSize: '1.3rem' }}>
        Criar Novo Tópico
      </h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-main)', fontWeight: 500 }}>
            Título <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <input
            type="text"
            value={titulo}
            onChange={e => setTitulo(e.target.value)}
            placeholder="Ex: Dúvida sobre normalização no Banco de Dados..."
            required
            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)', color: '#fff' }}
          />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-main)', fontWeight: 500 }}>
            Disciplina <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <select
            value={idDisciplina}
            onChange={e => setIdDisciplina(e.target.value)}
            required
            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)', color: '#fff' }}
          >
            <option value="">Selecione a disciplina...</option>
            {disciplinas.map(d => (
              <option key={d.id} value={d.id}>{d.nome}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button type="button" className="btn-outline" onClick={onCancelar}>Cancelar</button>
          <button type="submit" className="btn-premium" disabled={!titulo.trim() || !idDisciplina}>
            Criar Tópico
          </button>
        </div>
      </form>
    </div>
  );
}
