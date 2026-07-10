// HorarioCard alinhado ao BD real: exibe informações de SLOT_AGENDAMENTO + LOCAL + MONITOR de uma TURMA
import { SlotAgendamento } from '../../types/agendamento.types';
import { MonitorDaTurma, Disciplina } from '../../types/disciplina.types';

interface HorarioCardProps {
  slot: SlotAgendamento;
  disciplina: Disciplina;
  monitor: MonitorDaTurma;
  codigoTurma: string;
  horarioInicioTextual?: string;
  horarioFimTextual?: string;
}

export function HorarioCard({ slot, disciplina, monitor, codigoTurma, horarioInicioTextual, horarioFimTextual }: HorarioCardProps): JSX.Element {
  const local = slot.oferta_monitoria?.local;
  const isOnline = local?.e_online ?? false;

  let exibirHoraInicio = '';
  let exibirHoraFim = '';
  let exibirDataSlot = '';

  if (horarioInicioTextual && horarioFimTextual) {
    exibirHoraInicio = horarioInicioTextual.slice(0, 5);
    exibirHoraFim = horarioFimTextual.slice(0, 5);
    exibirDataSlot = 'Semanal';
  } else {
    const inicio = new Date(slot.data_hora_inicio);
    const fim = new Date(slot.data_hora_fim);
    exibirHoraInicio = inicio.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    exibirHoraFim = fim.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    exibirDataSlot = inicio.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  }

  return (
    <div className="glass-card fade-in" style={{
      padding: '1rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.6rem',
      borderLeft: `4px solid ${isOnline ? 'var(--accent-secondary)' : 'var(--accent-primary)'}`,
    }}>
      {/* Horário e modalidade */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ color: 'var(--text-main)', fontWeight: 'bold', fontSize: '1.05rem' }}>
          {exibirDataSlot === 'Semanal' ? '' : `${exibirDataSlot} • `}{exibirHoraInicio} – {exibirHoraFim}
        </span>
        <span className={`badge ${isOnline ? 'badge-success' : 'badge-primary'}`}>
          {isOnline ? 'Online' : 'Presencial'}
        </span>
      </div>

      {/* Disciplina e turma */}
      <div>
        <div style={{ color: 'var(--text-main)', fontWeight: 500, fontSize: '0.95rem' }}>
          {disciplina.nome}
        </div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          Turma: {codigoTurma}
        </div>
      </div>

      {/* Monitor */}
      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        👤 Monitor: <span style={{ color: 'var(--text-main)' }}>{monitor.nome}</span>
      </div>

      {/* Local */}
      <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
        📍 {isOnline
          ? (local?.link_online ?? 'Link online não informado')
          : (local?.sala ? `${local.predio} – Sala ${local.sala}` : (local?.predio ?? 'Local não informado'))
        }
      </div>
    </div>
  );
}
