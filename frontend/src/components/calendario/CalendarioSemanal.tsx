// CalendarioSemanal alinhado ao BD real
// Cada "entrada" no calendário é: TURMA → SLOT_AGENDAMENTO → LOCAL + MONITOR + DISCIPLINA
import { useMemo } from 'react';
import { HorarioCard } from './HorarioCard';
import { SlotAgendamento } from '../../types/agendamento.types';
import { MonitorDaTurma, Disciplina } from '../../types/disciplina.types';

// Entrada consolidada para exibição no calendário
export interface EntradaCalendario {
  id: string;
  slot: SlotAgendamento;
  disciplina: Disciplina;
  monitor: MonitorDaTurma;
  codigoTurma: string;
  diaSemanaTextual?: string;
  horarioInicioTextual?: string;
  horarioFimTextual?: string;
}

interface CalendarioSemanalProps {
  entradas: EntradaCalendario[];
}

const DIAS_SEMANA: { id: number; nome: string }[] = [
  { id: 1, nome: 'Segunda-feira' },
  { id: 2, nome: 'Terça-feira' },
  { id: 3, nome: 'Quarta-feira' },
  { id: 4, nome: 'Quinta-feira' },
  { id: 5, nome: 'Sexta-feira' },
  { id: 6, nome: 'Sábado' },
];

const MAPA_DIAS: Record<string, number> = {
  'SEGUNDA': 1,
  'TERCA': 2,
  'QUARTA': 3,
  'QUINTA': 4,
  'SEXTA': 5,
  'SABADO': 6,
  'DOMINGO': 0
};

export function CalendarioSemanal({ entradas }: CalendarioSemanalProps): JSX.Element {
  const entradasPorDia = useMemo(() => {
    const mapa = new Map<number, EntradaCalendario[]>();
    DIAS_SEMANA.forEach(d => mapa.set(d.id, []));
    entradas.forEach(e => {
      let diaSemana: number | undefined = undefined;
      if (e.diaSemanaTextual && e.diaSemanaTextual in MAPA_DIAS) {
        diaSemana = MAPA_DIAS[e.diaSemanaTextual];
      } else if (e.slot.data_hora_inicio) {
        const data = new Date(e.slot.data_hora_inicio);
        diaSemana = data.getDay();
      }
      
      if (diaSemana !== undefined && !isNaN(diaSemana)) {
        const lista = mapa.get(diaSemana);
        if (lista) lista.push(e);
      }
    });
    mapa.forEach(lista => lista.sort((a, b) => {
      if (a.horarioInicioTextual && b.horarioInicioTextual) {
        return a.horarioInicioTextual.localeCompare(b.horarioInicioTextual);
      }
      const timeA = new Date(a.slot.data_hora_inicio).getTime();
      const timeB = new Date(b.slot.data_hora_inicio).getTime();
      return timeA - timeB;
    }));
    return mapa;
  }, [entradas]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
      {DIAS_SEMANA.map(dia => {
        const slots = entradasPorDia.get(dia.id) ?? [];
        return (
          <div key={dia.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <h3 style={{
              color: 'var(--text-main)',
              borderBottom: '2px solid var(--accent-primary)',
              paddingBottom: '0.4rem',
              margin: '0 0 0.25rem 0',
              fontSize: '1rem',
            }}>
              {dia.nome}
            </h3>
            {slots.length === 0 ? (
              <div style={{
                padding: '1.5rem',
                textAlign: 'center',
                color: 'var(--text-muted)',
                background: 'rgba(255,255,255,0.02)',
                borderRadius: '8px',
                border: '1px dashed var(--glass-border)',
                fontSize: '0.85rem',
              }}>
                Sem monitorias
              </div>
            ) : (
              slots.map(e => (
                <HorarioCard
                  key={e.id}
                  slot={e.slot}
                  disciplina={e.disciplina}
                  monitor={e.monitor}
                  codigoTurma={e.codigoTurma}
                  horarioInicioTextual={e.horarioInicioTextual}
                  horarioFimTextual={e.horarioFimTextual}
                />
              ))
            )}
          </div>
        );
      })}
    </div>
  );
}
