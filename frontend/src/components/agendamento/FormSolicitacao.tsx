// FormSolicitacao alinhado ao BD real
// O aluno escolhe um SLOT (horário específico) e envia a solicitação
import { useState } from 'react';
import { SlotAgendamento } from '../../types/agendamento.types';
import { MonitorDaTurma } from '../../types/disciplina.types';

export interface HorarioDisponivel {
  slot: SlotAgendamento;
  monitor: MonitorDaTurma;
  codigoTurma: string;
}

interface FormSolicitacaoProps {
  horariosDisponiveis: HorarioDisponivel[];
  onSubmit: (payload: { slot_id: string; aluno_id: string; assunto: string }) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function FormSolicitacao({ horariosDisponiveis, onSubmit, onCancel, isLoading }: FormSolicitacaoProps): JSX.Element {
  const [slotSelecionadoId, setSlotSelecionadoId] = useState<string>('');
  const [assunto, setAssunto] = useState('');

  const horarioSelecionado = horariosDisponiveis.find(h => h.slot.id === slotSelecionadoId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!horarioSelecionado || !assunto) return;
    onSubmit({
      slot_id: horarioSelecionado.slot.id,
      aluno_id: 'aluno-fake', // O backend pegaria do token
      assunto: assunto,
    });
  };

  return (
    <div className="glass-card fade-in" style={{ padding: '2rem' }}>
      <h3 style={{ margin: '0 0 1.5rem 0', color: 'var(--text-main)', fontSize: '1.4rem' }}>
        Solicitar Atendimento
      </h3>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Seleção do horário de monitoria */}
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-main)', fontWeight: 500 }}>
            Horário de Monitoria Disponível <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <select
            value={slotSelecionadoId}
            onChange={e => setSlotSelecionadoId(e.target.value)}
            required
            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)', color: '#fff' }}
          >
            <option value="">Selecione um horário disponível...</option>
            {horariosDisponiveis.map(h => {
              const inicio = new Date(h.slot.data_hora_inicio);
              const fim = new Date(h.slot.data_hora_fim);
              const dataFormatada = inicio.toLocaleDateString('pt-BR');
              const horaInicio = inicio.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
              const horaFim = fim.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
              return (
                <option key={h.slot.id} value={h.slot.id}>
                  {dataFormatada} • {horaInicio}–{horaFim} • {h.monitor.nome} ({h.codigoTurma})
                </option>
              );
            })}
          </select>
        </div>

        {/* Detalhes do horário selecionado */}
        {horarioSelecionado && (
          <div style={{ padding: '1rem', background: 'rgba(130,87,229,0.1)', borderRadius: '8px', border: '1px solid rgba(130,87,229,0.3)' }}>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '0.25rem' }}>Local do atendimento</div>
            <div style={{ color: 'var(--text-main)' }}>
              {horarioSelecionado.slot.oferta_monitoria?.local?.e_online
                ? `Online – ${horarioSelecionado.slot.oferta_monitoria?.local.link_online ?? ''}`
                : `${horarioSelecionado.slot.oferta_monitoria?.local?.predio} – Sala ${horarioSelecionado.slot.oferta_monitoria?.local?.sala}`
              }
            </div>
          </div>
        )}

        {/* Assunto */}
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-main)', fontWeight: 500 }}>
            Assunto do Atendimento <span style={{ color: 'var(--danger)' }}>*</span>
          </label>
          <input
            type="text"
            value={assunto}
            onChange={e => setAssunto(e.target.value)}
            placeholder="Ex: Dúvida sobre comandos DML"
            required
            style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)', color: '#fff' }}
          />
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '0.5rem' }}>
          <button type="button" className="btn-outline" onClick={onCancel} disabled={isLoading}>Cancelar</button>
          <button type="submit" className="btn-premium" disabled={isLoading || !slotSelecionadoId || !assunto}>
            {isLoading ? 'Enviando...' : 'Confirmar Solicitação'}
          </button>
        </div>
      </form>
    </div>
  );
}
