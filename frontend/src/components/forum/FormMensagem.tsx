// FormMensagem — caixa para enviar uma nova MENSAGEM_FORUM
// Suporta resposta a uma mensagem pai
import { useState } from 'react';

interface FormMensagemProps {
  idTopico: string;
  idMensagemPai?: string; // se definido, é uma resposta a outra mensagem
  nomeDestinatario?: string;
  onSubmit: (corpo: string, idMensagemPai?: string) => void;
  onCancelar?: () => void;
}

export function FormMensagem({ idTopico, idMensagemPai, nomeDestinatario, onSubmit, onCancelar }: FormMensagemProps): JSX.Element {
  const [corpo, setCorpo] = useState('');

  const isResposta = idMensagemPai !== undefined;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!corpo.trim()) return;
    onSubmit(corpo, idMensagemPai);
    setCorpo('');
  };

  return (
    <div style={{ marginTop: '0.5rem' }}>
      {isResposta && nomeDestinatario && (
        <div style={{ fontSize: '0.85rem', color: 'var(--accent-primary)', marginBottom: '0.5rem' }}>
          ↩ Respondendo a <strong>{nomeDestinatario}</strong>
          {onCancelar && (
            <button onClick={onCancelar} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginLeft: '0.75rem', fontSize: '0.8rem' }}>
              cancelar
            </button>
          )}
        </div>
      )}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <textarea
          value={corpo}
          onChange={e => setCorpo(e.target.value)}
          placeholder={isResposta ? 'Escreva sua resposta...' : 'Escreva sua mensagem...'}
          required
          rows={isResposta ? 3 : 4}
          style={{
            width: '100%', padding: '0.85rem', borderRadius: '8px',
            border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.25)',
            color: '#fff', resize: 'vertical', fontFamily: 'inherit', fontSize: '0.95rem',
          }}
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn-premium" disabled={!corpo.trim()}>
            {isResposta ? 'Enviar Resposta' : 'Publicar Mensagem'}
          </button>
        </div>
      </form>
    </div>
  );
}
