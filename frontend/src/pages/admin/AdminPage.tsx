// Painel Admin do Professor — alinhado ao BD real
// Professor vê: suas TURMAS (via LECIONA), MONITORES de cada turma e AGENDAMENTOS
import { useState } from 'react';
import { Turma, Disciplina, Semestre, MonitorDaTurma } from '../../types/disciplina.types';
import { Agendamento } from '../../types/agendamento.types';
import { AgendamentoCard } from '../../components/agendamento/AgendamentoCard';
import { ModalConfirmarAcao } from '../../components/agendamento/ModalConfirmarAcao';

// ── Mock alinhado ao BD real ─────────────────────────────────────────────────
const MOCK_TURMAS: (Turma & { disciplina: Disciplina; semestre: Semestre; monitors: MonitorDaTurma[] })[] = [
  {
    id: 'turma-1',
    codigo: 'T01',
    disciplina_id: 'disc-1',
    semestre_id: 'sem-1',
    disciplina: { id: 'disc-1', nome: 'Banco de Dados', curso_id: 'curso-1' },
    semestre: { id: 'sem-1', sigla: '2024.1', data_inicio: '2024-03-01', data_fim: '2024-07-15' },
    monitors: [
      { id: 'mon-1', nome: 'Monitor João', email: 'joao@unb.br' },
    ],
  },
  {
    id: 'turma-2',
    codigo: 'T02',
    disciplina_id: 'disc-2',
    semestre_id: 'sem-1',
    disciplina: { id: 'disc-2', nome: 'Estruturas de Dados', curso_id: 'curso-1' },
    semestre: { id: 'sem-1', sigla: '2024.1', data_inicio: '2024-03-01', data_fim: '2024-07-15' },
    monitors: [
      { id: 'mon-2', nome: 'Monitor Ana', email: 'ana@unb.br' },
    ],
  },
];

const MOCK_AGENDAMENTOS_TURMA: Agendamento[] = [
  {
    id: 'ag-1', status: 'CONFIRMADO', assunto: 'Dúvida sobre SQL',
    slot_id: 'slot-1', aluno_id: 'aluno-1', respondido_em: '2024-06-25T14:30:00Z',
    slot: { id: 'slot-1', oferta_monitoria_id: 'of-1', data_hora_inicio: '2024-06-25T14:00:00Z', data_hora_fim: '2024-06-25T16:00:00Z', disponivel: false, oferta_monitoria: { id: 'of-1', turma_id: 'turma-1', monitor_id: 'mon-1', local_id: 'loc-1', local: { id: 'loc-1', predio: 'LINF', sala: '105', e_online: false } } },
    monitor: { id: 'mon-1', nome: 'Monitor João', email: 'joao@unb.br' },
    aluno:   { id: 'aluno-1', nome: 'Maria Aluna', email: 'maria@aluno.unb.br', matricula: '190000000' },
  },
  {
    id: 'ag-2', status: 'PENDENTE', assunto: 'Listas e Pilhas',
    slot_id: 'slot-2', aluno_id: 'aluno-2', solicitado_em: '2024-06-26T10:00:00Z',
    slot: { id: 'slot-2', oferta_monitoria_id: 'of-2', data_hora_inicio: '2024-06-28T10:00:00Z', data_hora_fim: '2024-06-28T12:00:00Z', disponivel: false, oferta_monitoria: { id: 'of-2', turma_id: 'turma-2', monitor_id: 'mon-2', local_id: 'loc-2', local: { id: 'loc-2', e_online: true, link_online: 'https://meet.google.com/abc-def' } } },
    monitor: { id: 'mon-2', nome: 'Monitor Ana', email: 'ana@unb.br' },
    aluno:   { id: 'aluno-2', nome: 'Pedro Aluno', email: 'pedro@aluno.unb.br', matricula: '190000001' },
  },
];
// ─────────────────────────────────────────────────────────────────────────────

type Aba = 'turmas' | 'agendamentos';

export function AdminPage(): JSX.Element {
  const [aba, setAba] = useState<Aba>('turmas');
  const [turmaSelecionadaId, setTurmaSelecionadaId] = useState<string | null>(null);

  const tabStyle = (ativo: boolean) => ({
    background: 'transparent', border: 'none',
    color: ativo ? 'var(--accent-primary)' : 'var(--text-muted)',
    fontSize: '1rem', fontWeight: ativo ? 700 : 400, cursor: 'pointer',
    paddingBottom: '0.5rem',
    borderBottom: ativo ? '2px solid var(--accent-primary)' : '2px solid transparent',
    transition: 'all 0.2s',
  });

  const totalMonitores = new Set(MOCK_TURMAS.flatMap(t => t.monitors.map(m => m.id))).size;
  const totalAgendamentos = MOCK_AGENDAMENTOS_TURMA.length;
  const pendentes = MOCK_AGENDAMENTOS_TURMA.filter(a => a.status === 'PENDENTE').length;

  return (
    <div style={{ padding: '2rem', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', margin: '0 0 0.25rem 0' }}>Painel do Professor</h1>
        <p style={{ color: 'var(--text-muted)', margin: 0 }}>Gerencie suas turmas, monitores e acompanhe os agendamentos.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2.5rem' }}>
        {[
          { label: 'Turmas Ativas',    valor: MOCK_TURMAS.length,    cor: 'var(--accent-primary)', icone: '🏫' },
          { label: 'Monitores',        valor: totalMonitores,         cor: 'var(--accent-secondary)', icone: '👥' },
          { label: 'Agendamentos',     valor: totalAgendamentos,      cor: 'var(--accent-purple)',    icone: '📅' },
          { label: 'Pendentes',        valor: pendentes,              cor: 'var(--warning)',          icone: '⏳' },
        ].map(card => (
          <div key={card.label} className="glass-card" style={{ padding: '1.25rem', textAlign: 'center', borderTop: `3px solid ${card.cor}` }}>
            <div style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>{card.icone}</div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: card.cor }}>{card.valor}</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{card.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '2rem', marginBottom: '2rem', borderBottom: '1px solid var(--glass-border)' }}>
        <button style={tabStyle(aba === 'turmas')} onClick={() => setAba('turmas')}>Minhas Turmas</button>
        <button style={tabStyle(aba === 'agendamentos')} onClick={() => setAba('agendamentos')}>Agendamentos das Turmas</button>
      </div>

      {aba === 'turmas' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {MOCK_TURMAS.map(turma => (
            <div 
              key={turma.id} 
              className="glass-card" 
              style={{ padding: '1.5rem', cursor: 'pointer', borderLeft: turmaSelecionadaId === turma.id ? '4px solid var(--accent-primary)' : '4px solid transparent' }}
              onClick={() => setTurmaSelecionadaId(turma.id)}
            >
              <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.2rem' }}>
                {turma.disciplina.nome}
              </h3>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Turma {turma.codigo} • {turma.semestre.sigla}
              </span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {turma.monitors.map(monitor => (
                  <li key={monitor.id} style={{ marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                    • {monitor.nome} <span style={{ color: 'var(--text-muted)' }}>({monitor.email})</span>
                  </li>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Aba: Agendamentos ── */}
      {aba === 'agendamentos' && (
        <div>
          {/* Filtro por turma */}
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              Filtrar por Turma
            </label>
            <select
              value={turmaSelecionadaId ?? ''}
              onChange={e => setTurmaSelecionadaId(e.target.value || null)}
              style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.3)', color: '#fff', minWidth: '250px' }}
            >
              <option value="">Todas as turmas</option>
              {MOCK_TURMAS.map(t => (
                <option key={t.id} value={t.id}>{t.disciplina.nome} – {t.codigo}</option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {MOCK_AGENDAMENTOS_TURMA.length === 0 ? (
              <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                Nenhum agendamento encontrado.
              </div>
            ) : (
              MOCK_AGENDAMENTOS_TURMA.map(a => (
                <AgendamentoCard key={a.id} agendamento={a} isMonitor />
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
