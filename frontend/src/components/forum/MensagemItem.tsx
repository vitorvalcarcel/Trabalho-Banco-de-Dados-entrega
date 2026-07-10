// MensagemItem — exibe uma mensagem do fórum
// Alinhado ao BD: resposta_forum
import { RespostaForum } from '../../types/forum.types';

interface MensagemItemProps {
  mensagem: RespostaForum;
  onResponder?: (idPai: string) => void;
}

function iniciais(nome?: string) {
  if (!nome) return '?';
  return nome.split(' ').map(p => p[0]).join('').substring(0, 2).toUpperCase();
}

export function MensagemItem({ mensagem, onResponder }: MensagemItemProps): JSX.Element {
  const data = new Date(mensagem.created_at).toLocaleDateString('pt-BR', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
      <div style={{
        padding: '1.25rem',
        borderRadius: '8px',
        border: '1px solid var(--glass-border)',
        background: 'rgba(255,255,255,0.03)',
        borderLeft: '1px solid var(--glass-border)',
      }}>
        {/* Cabeçalho da mensagem */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
          <div style={{
            width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-purple))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontSize: '0.75rem', fontWeight: 700,
          }}>
            {iniciais(mensagem.autor?.nome)}
          </div>
          <div>
            <div style={{ color: 'var(--text-main)', fontWeight: 500, fontSize: '0.9rem' }}>
              {mensagem.autor?.nome ?? 'Usuário'}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{data}</div>
          </div>
        </div>

        {/* Corpo da mensagem */}
        <p style={{ margin: 0, color: 'var(--text-main)', fontSize: '0.95rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
          {mensagem.conteudo}
        </p>

        {/* Botão de responder */}
        {onResponder && (
          <button
            onClick={() => onResponder(mensagem.id)}
            style={{
              marginTop: '0.75rem', background: 'transparent', border: 'none',
              color: 'var(--accent-primary)', cursor: 'pointer', fontSize: '0.85rem', padding: 0,
            }}
          >
            ↩ Responder
          </button>
        )}
      </div>
    </div>
  );
}
