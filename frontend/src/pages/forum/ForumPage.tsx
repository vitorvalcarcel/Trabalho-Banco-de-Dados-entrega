import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { PerguntaForum } from '../../types/forum.types';
import { Disciplina } from '../../types/disciplina.types';
import { TopicoCard } from '../../components/forum/TopicoCard';
import { FormTopico } from '../../components/forum/FormTopico';
import * as forumService from '../../services/forum.service';
import * as disciplinaService from '../../services/disciplina.service';
import toast from 'react-hot-toast';

export function ForumPage(): JSX.Element {
  const navigate = useNavigate();
  const { isAluno, usuario } = useAuth();
  const [topicos, setTopicos] = useState<PerguntaForum[]>([]);
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [busca, setBusca] = useState('');
  const [disciplinaFiltro, setDisciplinaFiltro] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    disciplinaService.listarDisciplinas().then(setDisciplinas).catch(() => {});
  }, []);

  useEffect(() => {
    if (!disciplinaFiltro) return;
    setIsLoading(true);
    forumService.listarTopicos(disciplinaFiltro)
      .then(res => setTopicos(res.items))
      .catch(() => toast.error('Erro ao carregar tópicos.'))
      .finally(() => setIsLoading(false));
  }, [disciplinaFiltro]);

  useEffect(() => {
    if (disciplinas.length > 0 && !disciplinaFiltro) {
      setDisciplinaFiltro(disciplinas[0].id);
    }
  }, [disciplinas, disciplinaFiltro]);

  const topicosFiltrados = useMemo(() => {
    if (!busca.trim()) return topicos;
    return topicos.filter(t => t.titulo.toLowerCase().includes(busca.toLowerCase()));
  }, [topicos, busca]);

  const handleCriarTopico = async (titulo: string, idDisciplina: string) => {
    try {
      const nova = await forumService.criarTopico({
        disciplina_id: idDisciplina,
        titulo,
        conteudo: '',
      });
      setTopicos(prev => [nova, ...prev]);
      setMostrarForm(false);
      toast.success('Tópico criado com sucesso!');
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      toast.error(detail || 'Erro ao criar tópico.');
    }
  };

  const getDisciplina = (id: string) => disciplinas.find(d => d.id === id);

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', margin: '0 0 0.4rem 0' }}>Fórum de Dúvidas</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Tire suas dúvidas e ajude outros alunos.</p>
        </div>
        {isAluno && (
          <button className="btn-premium" onClick={() => setMostrarForm(v => !v)}>
            {mostrarForm ? '✕ Cancelar' : '+ Novo Tópico'}
          </button>
        )}
      </div>

      {mostrarForm && isAluno && (
        <FormTopico
          disciplinas={disciplinas}
          onSubmit={handleCriarTopico}
          onCancelar={() => setMostrarForm(false)}
        />
      )}

      <div className="glass-card" style={{ padding: '1rem 1.5rem', marginBottom: '1.5rem', display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="🔍  Pesquisar tópico..."
          value={busca}
          onChange={e => setBusca(e.target.value)}
          style={{ flex: '2 1 200px', padding: '0.6rem 0.9rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.25)', color: '#fff' }}
        />
        <select
          value={disciplinaFiltro}
          onChange={e => setDisciplinaFiltro(e.target.value)}
          style={{ flex: '1 1 160px', padding: '0.6rem 0.9rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.25)', color: '#fff' }}
        >
          <option value="">Selecione uma disciplina</option>
          {disciplinas.map(d => <option key={d.id} value={d.id}>{d.nome}</option>)}
        </select>
      </div>

      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
        {isLoading ? 'Carregando...' : `${topicosFiltrados.length} tópico${topicosFiltrados.length !== 1 ? 's' : ''}`}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {!disciplinaFiltro ? (
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Selecione uma disciplina para ver os tópicos.
          </div>
        ) : isLoading ? (
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Carregando tópicos...
          </div>
        ) : topicosFiltrados.length === 0 ? (
          <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            Nenhum tópico encontrado para esta disciplina.
          </div>
        ) : (
          topicosFiltrados.map(t => (
            <TopicoCard
              key={t.id}
              topico={t}
              disciplina={getDisciplina(t.disciplina_id)}
              onClick={() => navigate(`/forum/${t.id}`)}
            />
          ))
        )}
      </div>
    </div>
  );
}
