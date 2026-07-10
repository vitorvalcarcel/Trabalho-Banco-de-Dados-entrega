import { useState } from 'react';

interface FormRespostaProps {
  onSubmit: (conteudo: string) => void;
  isLoading?: boolean;
}

export function FormResposta({ onSubmit, isLoading }: FormRespostaProps): JSX.Element {
  const [conteudo, setConteudo] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!conteudo.trim()) return;
    onSubmit(conteudo);
    setConteudo('');
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
      <textarea 
        value={conteudo}
        onChange={e => setConteudo(e.target.value)}
        placeholder="Escreva sua resposta..."
        required
        rows={4}
        style={{ 
          width: '100%', padding: '1rem', borderRadius: '8px', 
          border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.2)', 
          color: '#fff', resize: 'vertical' 
        }}
      />
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" className="btn-premium" disabled={isLoading || !conteudo.trim()}>
          {isLoading ? 'Enviando...' : 'Enviar Resposta'}
        </button>
      </div>
    </form>
  );
}
