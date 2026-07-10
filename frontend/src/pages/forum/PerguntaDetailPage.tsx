import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { PerguntaForum, RespostaForum } from '../../types/forum.types';
import { MensagemItem } from '../../components/forum/MensagemItem';
import { FormMensagem } from '../../components/forum/FormMensagem';
import * as forumService from '../../services/forum.service';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';

export function TopicoDetailPage(): JSX.Element {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario, isAdmin } = useAuth();
  const [topico, setTopico] = useState<PerguntaForum | null>(null);
  const [mensagens, setMensagens] = useState<RespostaForum[]>([]);
  const [respondendoId, setRespondendoId] = useState<string | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);

  const podeDeletar = topico && usuario && (usuario.id === topico.autor_id || isAdmin);

  const handleDeletarTopico = async () => {
    if (!id) return;
    if (!window.confirm('Tem certeza de que deseja excluir permanentemente este tópico?')) return;
    try {
      await forumService.deletarTopico(id);
      toast.success('Tópico excluído com sucesso!');
      navigate('/forum');
    } catch (error: any) {
      toast.error('Erro ao excluir o tópico.');
    }
  };

  useEffect(() => {
    if (!id) return;
    setIsLoading(true);
    forumService.getTopico(id)
      .then(data => {
        setTopico(data);
        const detalhado = data as any;
        if (detalhado.respostas) {
          setMensagens(detalhado.respostas);
        }
      })
      .catch(() => toast.error('Erro ao carregar o tópico.'))
      .finally(() => setIsLoading(false));
  }, [id]);

  const getMensagemById = (msgId: string): RespostaForum | undefined =>
    mensagens.find(m => m.id === msgId);

  const mensagemPai = respondendoId ? getMensagemById(respondendoId) : undefined;

  const handleEnviarMensagem = async (corpo: string) => {
    if (!id) return;
    try {
      const nova = await forumService.criarResposta(id, corpo);
      setMensagens(prev => [...prev, nova]);
      setRespondendoId(undefined);
      toast.success('Resposta enviada!');
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      toast.error(detail || 'Erro ao enviar resposta.');
    }
  };

  if (isLoading) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        Carregando tópico...
      </div>
    );
  }

  if (!topico) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        Tópico não encontrado.{' '}
        <button onClick={() => navigate('/forum')} style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', cursor: 'pointer' }}>
          Voltar ao fórum
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <button
        onClick={() => navigate('/forum')}
        style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', marginBottom: '1.5rem', fontSize: '0.9rem' }}
      >
        ← Voltar ao Fórum
      </button>

      <div className="glass-card fade-in" style={{ padding: '2rem', marginBottom: '2rem', borderLeft: '4px solid var(--accent-primary)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
          <h1 style={{ fontSize: '1.75rem', margin: '0 0 0.75rem 0', color: 'var(--text-main)', lineHeight: 1.3, flex: 1 }}>
            {topico.titulo}
          </h1>
          {podeDeletar && (
            <button
              onClick={handleDeletarTopico}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                background: '#f75a68',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: 600,
                transition: 'background 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#d94352')}
              onMouseLeave={(e) => (e.currentTarget.style.background = '#f75a68')}
            >
              Excluir Tópico
            </button>
          )}
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
          Criado por <span style={{ color: 'var(--text-main)' }}>{topico.autor?.nome ?? 'Desconhecido'}</span>
          {' · '}
          {new Date(topico.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })}
          {topico.resolvida && (
            <span style={{ marginLeft: '1rem', color: 'var(--success)', fontWeight: 600 }}>✓ Resolvida</span>
          )}
        </div>
        <p style={{ margin: 0, color: 'var(--text-main)', fontSize: '0.95rem', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
          {topico.conteudo}
        </p>
      </div>

      <h3 style={{ color: 'var(--text-main)', marginBottom: '1rem' }}>
        {mensagens.length} resposta{mensagens.length !== 1 ? 's' : ''}
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2.5rem' }}>
        {mensagens.map(m => (
          <MensagemItem
            key={m.id}
            mensagem={m}
            onResponder={msgId => setRespondendoId(msgId)}
          />
        ))}
      </div>

      <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '2rem' }}>
        <h3 style={{ color: 'var(--text-main)', marginBottom: '1rem' }}>
          {respondendoId ? 'Respondendo...' : 'Adicionar Resposta'}
        </h3>
        <FormMensagem
          idTopico={String(id)}
          idMensagemPai={respondendoId}
          nomeDestinatario={mensagemPai?.autor?.nome}
          onSubmit={handleEnviarMensagem}
          onCancelar={() => setRespondendoId(undefined)}
        />
      </div>
    </div>
  );
}
