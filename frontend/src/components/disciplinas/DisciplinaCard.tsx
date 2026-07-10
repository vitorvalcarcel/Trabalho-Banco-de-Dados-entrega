// DisciplinaCard — exibe uma disciplina com curso e departamento
import { Disciplina } from '../../types/disciplina.types';

interface DisciplinaCardProps {
  disciplina: Disciplina;
  onClick?: () => void;
}

export function DisciplinaCard({ disciplina, onClick }: DisciplinaCardProps): JSX.Element {
  return (
    <div
      className="glass-card fade-in"
      onClick={onClick}
      style={{
        padding: '1.5rem',
        cursor: onClick ? 'pointer' : 'default',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        borderLeft: '4px solid var(--accent-primary)',
      }}
    >
      <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.1rem', lineHeight: 1.4 }}>
        {disciplina.nome}
      </h3>

      {disciplina.curso && (
        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          📚 Curso: <span style={{ color: 'var(--text-main)' }}>{disciplina.curso.nome}</span>
          {disciplina.curso.turno && (
            <span style={{ marginLeft: '0.5rem', color: 'var(--accent-secondary)', fontSize: '0.75rem' }}>
              ({disciplina.curso.turno})
            </span>
          )}
        </div>
      )}

      {disciplina.curso?.departamento && (
        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          🏛️ Departamento: <span style={{ color: 'var(--text-main)' }}>{disciplina.curso.departamento.nome}</span>
        </div>
      )}
    </div>
  );
}
