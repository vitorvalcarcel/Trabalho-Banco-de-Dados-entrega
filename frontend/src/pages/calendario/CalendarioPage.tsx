import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { CalendarioSemanal, EntradaCalendario } from '../../components/calendario/CalendarioSemanal';
import { FiltrosCalendario } from '../../components/calendario/FiltrosCalendario';
import { FormHorarioMonitor } from '../../components/calendario/FormHorarioMonitor';
import { Disciplina, Semestre } from '../../types/disciplina.types';
import * as disciplinaService from '../../services/disciplina.service';
import * as horarioService from '../../services/horario.service';
import toast from 'react-hot-toast';
import { extrairMensagemErro } from '../../utils/erro';

export function CalendarioPage(): JSX.Element {
  const { isMonitor } = useAuth();
  const [filtros, setFiltros] = useState<{ disciplinaId?: string; semestreId?: string; apenasOnline?: boolean }>({});
  const [showForm, setShowForm] = useState(false);
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>([]);
  const [entradas, setEntradas] = useState<EntradaCalendario[]>([]);
  const [semestres] = useState<Semestre[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    disciplinaService.listarDisciplinas().then(setDisciplinas).catch(() => {});
  }, []);

  const carregarHorarios = (disciplinaId: string) => {
    setIsLoading(true);
    horarioService.listarHorarios(disciplinaId)
      .then(data => {
        const mapped: EntradaCalendario[] = (data || []).map((h: any) => ({
          id: h.horario_id ?? h.id ?? String(Math.random()),
          codigoTurma: h.disciplina_codigo ?? '',
          disciplina: { id: disciplinaId, nome: h.disciplina_nome ?? '', codigo: h.disciplina_codigo ?? '', curso_id: '' },
          monitor: { id: h.monitor_id ?? '', nome: h.monitor_nome ?? 'Monitor', email: h.monitor_email ?? '' },
          slot: {
            id: h.horario_id ?? '',
            oferta_monitoria_id: h.oferta_monitoria_id ?? '',
            data_hora_inicio: '',
            data_hora_fim: '',
            disponivel: true,
            oferta_monitoria: {
              id: h.oferta_monitoria_id ?? '',
              turma_id: '',
              monitor_id: h.monitor_id ?? '',
              local_id: '',
              local: {
                id: '',
                e_online: h.modalidade === 'REMOTA',
                link_online: h.link_online ?? '',
                predio: h.modalidade === 'REMOTA' ? '' : (h.local_atendimento?.includes(' - ') ? h.local_atendimento.split(' - ')[0] : h.local_atendimento ?? ''),
                sala: h.modalidade === 'REMOTA' ? '' : (h.local_atendimento?.includes(' - ') ? h.local_atendimento.split(' - ')[1] : ''),
              }
            },
          },
          diaSemanaTextual: h.dia_semana,
          horarioInicioTextual: h.horario_inicio,
          horarioFimTextual: h.horario_fim,
        }));
        setEntradas(mapped);
      })
      .catch(() => toast.error('Erro ao carregar horários.'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    if (!filtros.disciplinaId) {
      setEntradas([]);
      return;
    }
    carregarHorarios(filtros.disciplinaId);
  }, [filtros.disciplinaId]);

  const entradasFiltradas = useMemo(() => {
    let resultado = [...entradas];
    if (filtros.apenasOnline)
      resultado = resultado.filter(e => e.slot.oferta_monitoria?.local?.e_online);
    return resultado;
  }, [entradas, filtros.apenasOnline]);

  return (
    <div style={{ padding: '2rem', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '2rem', margin: '0 0 0.5rem 0' }}>Calendário de Monitorias</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>
            Horários de atendimento organizados por dia da semana. Filtre por disciplina ou modalidade.
          </p>
        </div>

        {isMonitor && (
          <button
            className="btn-premium"
            onClick={() => setShowForm(true)}
          >
            + Cadastrar Horário
          </button>
        )}
      </div>

      <FiltrosCalendario
        disciplinas={disciplinas}
        semestres={semestres}
        onChange={setFiltros}
      />

      {!filtros.disciplinaId && (
        <div className="glass-card" style={{ marginTop: '2rem', padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Selecione uma disciplina para visualizar os horários de monitoria.
        </div>
      )}

      {filtros.disciplinaId && isLoading && (
        <div className="glass-card" style={{ marginTop: '2rem', padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          Carregando horários...
        </div>
      )}

      {filtros.disciplinaId && !isLoading && (
        <div style={{ marginTop: '2rem' }}>
          <CalendarioSemanal entradas={entradasFiltradas} />
        </div>
      )}

      {showForm && (
        <FormHorarioMonitor
          onClose={() => setShowForm(false)}
          onSubmit={async (dados, ofertaId) => {
            try {
              await horarioService.criarHorario(dados, ofertaId);
              toast.success('Horário cadastrado com sucesso!');
              if (filtros.disciplinaId) {
                carregarHorarios(filtros.disciplinaId);
              }
              setShowForm(false);
            } catch (error: any) {
              toast.error(extrairMensagemErro(error, 'Erro ao cadastrar horário.'));
            }
          }}
        />
      )}
    </div>
  );
}
