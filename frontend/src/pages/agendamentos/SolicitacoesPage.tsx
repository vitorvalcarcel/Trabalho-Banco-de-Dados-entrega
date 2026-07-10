import { useState } from 'react';
import { AgendamentoCard } from '../../components/agendamento/AgendamentoCard';
import { ModalConfirmarAcao } from '../../components/agendamento/ModalConfirmarAcao';

export function SolicitacoesPage(): JSX.Element {
  const [solicitacoes, setSolicitacoes] = useState<any[]>([]); // Mock vazio
  const [idParaAcao, setIdParaAcao] = useState<{ id: string, tipo: 'confirmar' | 'recusar' } | null>(null);

  const handleAcao = () => {
    alert(`Ação ${idParaAcao?.tipo} realizada! (Mock)`);
    setIdParaAcao(null);
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '2rem', color: 'var(--text-main)' }}>Solicitações de Atendimento</h1>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {solicitacoes.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhuma solicitação pendente.</div>
        ) : (
          solicitacoes.map(s => (
            <AgendamentoCard 
              key={s.id} 
              agendamento={s} 
              isMonitor={true}
            />
          ))
        )}
      </div>

      {idParaAcao && (
        <ModalConfirmarAcao 
          titulo={idParaAcao.tipo === 'confirmar' ? 'Confirmar Agendamento' : 'Recusar Agendamento'}
          mensagem={`Tem certeza que deseja ${idParaAcao.tipo} esta solicitação?`}
          textoConfirmar="Sim"
          corConfirmar={idParaAcao.tipo === 'confirmar' ? 'success' : 'danger'}
          onConfirm={handleAcao}
          onCancel={() => setIdParaAcao(null)}
        />
      )}
    </div>
  );
}
