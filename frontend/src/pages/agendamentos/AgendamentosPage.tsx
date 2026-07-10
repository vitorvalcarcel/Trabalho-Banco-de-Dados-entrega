import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Agendamento } from '../../types/agendamento.types';
import { AgendamentoCard } from '../../components/agendamento/AgendamentoCard';
import { FormSolicitacao } from '../../components/agendamento/FormSolicitacao';
import { ModalConfirmarAcao } from '../../components/agendamento/ModalConfirmarAcao';
import * as agendamentoService from '../../services/agendamento.service';
import * as slotService from '../../services/slot.service';
import toast from 'react-hot-toast';
import { extrairMensagemErro } from '../../utils/erro';

export function AgendamentosPage(): JSX.Element {
  const { isMonitor, isProfessor } = useAuth();

  const [agendamentosAluno, setAgendamentosAluno] = useState<Agendamento[]>([]);
  const [abaAluno, setAbaAluno] = useState<'meus' | 'solicitar'>('meus');
  const [idParaCancelar, setIdParaCancelar] = useState<string | null>(null);
  const [solicitacoes, setSolicitacoes] = useState<Agendamento[]>([]);
  const [filtroStatus, setFiltroStatus] = useState<string>('');
  const [idParaConfirmar, setIdParaConfirmar] = useState<string | null>(null);
  const [idParaRecusar, setIdParaRecusar] = useState<string | null>(null);
  const [horariosDisponiveis, setHorariosDisponiveis] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const carregarDados = useCallback(async () => {
    setIsLoading(true);
    try {
      if (isMonitor) {
        const data = await agendamentoService.listarSolicitacoesRecebidas();
        setSolicitacoes(data);
      } else {
        const data = await agendamentoService.listarMeusAgendamentos();
        setAgendamentosAluno(data);
      }
    } catch (error) {
      toast.error('Erro ao carregar agendamentos.');
    } finally {
      setIsLoading(false);
    }
  }, [isMonitor]);

  useEffect(() => {
    carregarDados();
  }, [carregarDados]);

  useEffect(() => {
    if (!isMonitor && abaAluno === 'solicitar') {
      slotService.listarHorariosDisponiveis()
        .then(data => {
          const mapped = (data || []).map((s: any) => ({
            slot: s,
            monitor: s.oferta_monitoria?.monitor ?? { id: '', nome: 'Monitor', email: '' },
            codigoTurma: s.oferta_monitoria?.disciplina?.codigo ?? '',
          }));
          setHorariosDisponiveis(mapped);
        })
        .catch(() => {});
    }
  }, [abaAluno, isMonitor]);

  const handleCancelarAluno = async () => {
    if (!idParaCancelar) return;
    try {
      await agendamentoService.cancelarAgendamento(idParaCancelar);
      toast.success('Agendamento cancelado.');
      setAgendamentosAluno(prev =>
        prev.map(a => a.id === idParaCancelar ? { ...a, status: 'CANCELADO' as const } : a)
      );
    } catch {
      toast.error('Erro ao cancelar agendamento.');
    } finally {
      setIdParaCancelar(null);
    }
  };

  const handleConfirmarMonitor = async () => {
    if (!idParaConfirmar) return;
    try {
      await agendamentoService.confirmarAgendamento(idParaConfirmar);
      toast.success('Agendamento confirmado!');
      setSolicitacoes(prev =>
        prev.map(a => a.id === idParaConfirmar ? { ...a, status: 'CONFIRMADO' as const } : a)
      );
    } catch {
      toast.error('Erro ao confirmar agendamento.');
    } finally {
      setIdParaConfirmar(null);
    }
  };

  const handleRecusarMonitor = async () => {
    if (!idParaRecusar) return;
    try {
      await agendamentoService.recusarAgendamento(idParaRecusar);
      toast.success('Agendamento recusado.');
      setSolicitacoes(prev =>
        prev.map(a => a.id === idParaRecusar ? { ...a, status: 'RECUSADO' as const } : a)
      );
    } catch {
      toast.error('Erro ao recusar agendamento.');
    } finally {
      setIdParaRecusar(null);
    }
  };

  const handleSolicitar = async (payload: any) => {
    try {
      await agendamentoService.solicitarAgendamento(payload);
      toast.success('Solicitação enviada com sucesso!');
      setAbaAluno('meus');
      carregarDados();
    } catch (error: any) {
      toast.error(extrairMensagemErro(error, 'Erro ao enviar solicitação.'));
    }
  };

  const tabStyle = (ativo: boolean) => ({
    background: 'transparent', border: 'none',
    color: ativo ? 'var(--accent-primary)' : 'var(--text-muted)',
    fontSize: '1rem', fontWeight: ativo ? 700 : 400, cursor: 'pointer',
    paddingBottom: '0.5rem',
    borderBottom: ativo ? '2px solid var(--accent-primary)' : '2px solid transparent',
    transition: 'all 0.2s',
  });

  const solicitacoesFiltradas = filtroStatus
    ? solicitacoes.filter(s => s.status === filtroStatus)
    : solicitacoes;

  if (isLoading) {
    return (
      <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
        Carregando agendamentos...
      </div>
    );
  }

  if (isMonitor) {
    return (
      <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', margin: '0 0 0.5rem 0' }}>Solicitações Recebidas</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Alunos que solicitaram atendimento com você.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
          {['', 'PENDENTE', 'CONFIRMADO', 'CANCELADO', 'RECUSADO'].map(s => (
            <button
              key={s}
              onClick={() => setFiltroStatus(s)}
              style={{
                padding: '0.4rem 1rem', borderRadius: '20px', cursor: 'pointer', fontSize: '0.85rem',
                border: `1px solid ${filtroStatus === s ? 'var(--accent-primary)' : 'var(--glass-border)'}`,
                background: filtroStatus === s ? 'rgba(130,87,229,0.2)' : 'transparent',
                color: filtroStatus === s ? 'var(--accent-primary)' : 'var(--text-muted)',
              }}
            >
              {s || 'Todos'}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {solicitacoesFiltradas.length === 0 ? (
            <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              Nenhuma solicitação encontrada.
            </div>
          ) : (
            solicitacoesFiltradas.map(s => (
              <div key={s.id}>
                <AgendamentoCard agendamento={s} isMonitor />
                {s.status === 'PENDENTE' && (
                  <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => setIdParaRecusar(s.id)}
                      style={{ background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '0.4rem 1.25rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
                    >
                      Recusar
                    </button>
                    <button
                      onClick={() => setIdParaConfirmar(s.id)}
                      style={{ background: 'rgba(4,211,97,0.15)', border: '1px solid var(--success)', color: 'var(--success)', padding: '0.4rem 1.25rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
                    >
                      ✓ Confirmar
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {idParaConfirmar !== null && (
          <ModalConfirmarAcao titulo="Confirmar Agendamento" mensagem="Confirmar esta solicitação de atendimento?" textoConfirmar="Confirmar" corConfirmar="success" onConfirm={handleConfirmarMonitor} onCancel={() => setIdParaConfirmar(null)} />
        )}
        {idParaRecusar !== null && (
          <ModalConfirmarAcao titulo="Recusar Agendamento" mensagem="Recusar esta solicitação? O aluno será notificado." textoConfirmar="Recusar" corConfirmar="danger" onConfirm={handleRecusarMonitor} onCancel={() => setIdParaRecusar(null)} />
        )}
      </div>
    );
  }

  return (
    <div style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '2rem', margin: 0 }}>
          {isProfessor ? 'Visualização de Agendamentos' : 'Meus Agendamentos'}
        </h1>
        {abaAluno === 'meus' && !isProfessor && (
          <button className="btn-premium" onClick={() => setAbaAluno('solicitar')}>
            + Solicitar Atendimento
          </button>
        )}
      </div>

      <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)' }}>
        <button style={tabStyle(abaAluno === 'meus')} onClick={() => setAbaAluno('meus')}>
          {isProfessor ? 'Todos os Atendimentos' : 'Meus Atendimentos'}
        </button>
        {!isProfessor && (
          <button style={tabStyle(abaAluno === 'solicitar')} onClick={() => setAbaAluno('solicitar')}>
            Solicitar Novo
          </button>
        )}
      </div>

      {abaAluno === 'meus' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {agendamentosAluno.length === 0 ? (
            <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              Nenhum agendamento encontrado.
            </div>
          ) : (
            agendamentosAluno.map(a => (
              <AgendamentoCard key={a.id} agendamento={a} onCancelar={!isProfessor ? id => setIdParaCancelar(id) : undefined} />
            ))
          )}
        </div>
      )}

      {abaAluno === 'solicitar' && (
        <FormSolicitacao
          horariosDisponiveis={horariosDisponiveis}
          onSubmit={handleSolicitar}
          onCancel={() => setAbaAluno('meus')}
        />
      )}

      {idParaCancelar !== null && (
        <ModalConfirmarAcao titulo="Cancelar Agendamento" mensagem="Tem certeza que deseja cancelar este agendamento?" textoConfirmar="Sim, Cancelar" corConfirmar="danger" onConfirm={handleCancelarAluno} onCancel={() => setIdParaCancelar(null)} />
      )}
    </div>
  );
}
