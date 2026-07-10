// AgendamentoCard alinhado ao BD real: AGENDAMENTO + SLOT_AGENDAMENTO + LOCAL
import { Agendamento, StatusAgendamento } from '../../types/agendamento.types';

interface AgendamentoCardProps {
  agendamento: Agendamento;
  isMonitor?: boolean;      // Monitor vê o nome do aluno; aluno vê o nome do monitor
  onCancelar?: (id: string) => void;
}

const STATUS_CONFIG: Record<StatusAgendamento, { borderColor: string; badgeClass: string }> = {
  CONFIRMADO: { borderColor: 'var(--success)',         badgeClass: 'badge-success' },
  PENDENTE:   { borderColor: 'var(--warning)',         badgeClass: 'badge-warning' },
  CANCELADO:  { borderColor: 'var(--danger)',          badgeClass: 'badge-danger'  },
  RECUSADO:   { borderColor: 'var(--danger)',          badgeClass: 'badge-danger'  },
};

export function AgendamentoCard({ agendamento, isMonitor, onCancelar }: AgendamentoCardProps): JSX.Element {
  const { borderColor, badgeClass } = STATUS_CONFIG[agendamento.status] ?? { borderColor: 'var(--glass-border)', badgeClass: 'badge' };

  const slot = agendamento.slot;
  const local = slot?.oferta_monitoria?.local;
  const outraPessoa = isMonitor ? agendamento.aluno : agendamento.monitor;

  const localTexto = local?.e_online
    ? `Online – ${local.link_online ?? 'link não informado'}`
    : `${local?.predio ?? ''} – Sala ${local?.sala ?? 'N/A'}`;

  const dataHoraInicio = slot ? new Date(slot.data_hora_inicio) : null;
  const dataHoraFim = slot ? new Date(slot.data_hora_fim) : null;

  return (
    <div className="glass-card fade-in" style={{ padding: '1.5rem', borderLeft: `4px solid ${borderColor}` }}>
      {/* Cabeçalho: data e status */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
        <div>
          <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1rem' }}>
            {dataHoraInicio ? dataHoraInicio.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Data Indefinida'}
          </h4>
          {dataHoraInicio && dataHoraFim && (
            <span style={{ color: 'var(--accent-primary)', fontWeight: 600, fontSize: '0.9rem' }}>
              {dataHoraInicio.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} – {dataHoraFim.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          )}
        </div>
        <span className={`badge ${badgeClass}`}>{agendamento.status}</span>
      </div>

      <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: 500 }}>
        Assunto: <span style={{ color: 'var(--text-main)' }}>{agendamento.assunto}</span>
      </div>

      {/* Outra pessoa envolvida */}
      {outraPessoa && (
        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.5rem' }}>
          {isMonitor ? '🎓 Aluno' : '👤 Monitor'}: {' '}
          <span style={{ color: 'var(--text-main)' }}>{outraPessoa.nome}</span>
        </div>
      )}

      {/* Local */}
      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.75rem' }}>
        📍 {localTexto}
      </div>
      
      {agendamento.mensagem_monitor && (
        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.75rem', fontStyle: 'italic', paddingLeft: '0.5rem', borderLeft: '2px solid var(--glass-border)' }}>
          Mensagem do monitor: {agendamento.mensagem_monitor}
        </div>
      )}

      {/* Ação de cancelar (apenas PENDENTE) */}
      {agendamento.status === 'PENDENTE' && onCancelar && (
        <button
          onClick={() => onCancelar(agendamento.id)}
          style={{ background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '0.4rem 1rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.85rem' }}
        >
          Cancelar
        </button>
      )}
    </div>
  );
}
