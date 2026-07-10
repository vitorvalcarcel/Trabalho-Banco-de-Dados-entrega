import { useState } from 'react';
import { SlotCard } from '../../components/agendamento/SlotCard';
import { FormCriarSlot } from '../../components/agendamento/FormCriarSlot';

export function SlotsPage(): JSX.Element {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [slots, setSlots] = useState<any[]>([]); // Mock vazio

  const handleCriarSlot = (inicio: string, fim: string) => {
    alert(`Slot criado de ${inicio} até ${fim}`);
    setIsModalOpen(false);
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', margin: '0 0 0.5rem 0', color: 'var(--text-main)' }}>Meus Horários de Atendimento</h1>
          <p style={{ color: 'var(--text-muted)', margin: 0 }}>Gerencie os slots em que você está disponível para alunos.</p>
        </div>
        <button className="btn-premium" onClick={() => setIsModalOpen(true)}>
          + Disponibilizar Horário
        </button>
      </div>

      {isModalOpen && (
        <div style={{ marginBottom: '2rem' }}>
          <FormCriarSlot onSubmit={handleCriarSlot} onCancel={() => setIsModalOpen(false)} />
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {slots.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Nenhum slot disponibilizado.</div>
        ) : (
          slots.map(s => <SlotCard key={s.id} slot={s} />)
        )}
      </div>
    </div>
  );
}
