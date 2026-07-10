// TopicoCard — card de um tópico do fórum
// Alinhado ao BD real: pergunta_forum
import { PerguntaForum } from '../../types/forum.types';
import { Disciplina } from '../../types/disciplina.types';

interface TopicoCardProps {
  topico: PerguntaForum;
  disciplina?: Disciplina;
  onClick?: () => void;
}

export function TopicoCard({ topico, disciplina, onClick }: TopicoCardProps): JSX.Element {
  const data = new Date(topico.created_at).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', year: 'numeric',
  });

  return (
    <div
      className="glass-card fade-in"
      onClick={onClick}
      style={{
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        cursor: 'pointer',
        borderLeft: '4px solid var(--accent-primary)',
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateX(4px)'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.transform = 'translateX(0)'; }}
    >
      {/* Título */}
      <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.15rem', lineHeight: 1.4 }}>
        {topico.titulo}
      </h4>

      {/* Disciplina */}
      {disciplina && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.6rem', borderRadius: '20px', background: 'rgba(130,87,229,0.2)', color: 'var(--accent-primary)', fontWeight: 500 }}>
            {disciplina.nome}
          </span>
        </div>
      )}

      {/* Rodapé: criador + data + total de mensagens */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.75rem', borderTop: '1px solid var(--glass-border)' }}>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          por <span style={{ color: 'var(--text-main)' }}>{topico.autor?.nome ?? 'Usuário'}</span> • {data}
        </span>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          💬 {topico.total_respostas ?? 0} mensagem{(topico.total_respostas !== 1) ? 's' : ''}
        </span>
      </div>
    </div>
  );
}
