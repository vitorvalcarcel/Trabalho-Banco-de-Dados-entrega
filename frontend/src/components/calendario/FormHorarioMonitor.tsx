import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { listarOfertas } from '../../services/oferta.service';

interface FormHorarioMonitorProps {
  onClose: () => void;
  onSubmit: (dados: any, ofertaId: string) => void;
}

export function FormHorarioMonitor({ onClose, onSubmit }: FormHorarioMonitorProps): JSX.Element {
  const { usuario } = useAuth();
  const [minhasOfertas, setMinhasOfertas] = useState<any[]>([]);
  const [ofertaId, setOfertaId] = useState('');
  const [diaSemana, setDiaSemana] = useState('SEGUNDA');
  const [horaInicio, setHoraInicio] = useState('');
  const [horaFim, setHoraFim] = useState('');
  const [isOnline, setIsOnline] = useState(false);
  const [predio, setPredio] = useState('');
  const [sala, setSala] = useState('');
  const [linkOnline, setLinkOnline] = useState('');

  useEffect(() => {
    listarOfertas()
      .then(data => {
        const filtradas = (data || []).filter((o: any) => o.monitor_id === usuario?.id && o.ativa);
        setMinhasOfertas(filtradas);
      })
      .catch(() => toast.error('Erro ao carregar suas disciplinas de monitoria.'));
  }, [usuario]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ofertaId || !horaInicio || !horaFim) {
      toast.error('Preencha a disciplina e os horários!');
      return;
    }
    
    const local = isOnline
      ? linkOnline
      : (predio && sala ? `${predio} - ${sala}` : predio || sala || '');

    onSubmit({
      dia_semana: diaSemana,
      horario_inicio: horaInicio,
      horario_fim: horaFim,
      local_atendimento: local || null,
      observacoes: null
    }, ofertaId);
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        <div style={styles.header}>
          <h2>Cadastrar Novo Horário</h2>
          <button onClick={onClose} style={styles.closeBtn}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label>Disciplina</label>
            <select value={ofertaId} onChange={e => setOfertaId(e.target.value)} style={styles.input} required>
              <option value="" disabled>Selecione a disciplina...</option>
              {minhasOfertas.map(o => (
                <option key={o.id} value={o.id}>
                  {o.disciplina?.nome} ({o.disciplina?.codigo})
                </option>
              ))}
            </select>
          </div>

          <div style={styles.row}>
            <div style={styles.field}>
              <label>Dia da Semana</label>
              <select value={diaSemana} onChange={e => setDiaSemana(e.target.value)} style={styles.input}>
                <option value="SEGUNDA">Segunda-feira</option>
                <option value="TERCA">Terça-feira</option>
                <option value="QUARTA">Quarta-feira</option>
                <option value="QUINTA">Quinta-feira</option>
                <option value="SEXTA">Sexta-feira</option>
                <option value="SABADO">Sábado</option>
              </select>
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.field}>
              <label>Hora Início</label>
              <input type="time" value={horaInicio} onChange={e => setHoraInicio(e.target.value)} style={styles.input} required />
            </div>
            <div style={styles.field}>
              <label>Hora Fim</label>
              <input type="time" value={horaFim} onChange={e => setHoraFim(e.target.value)} style={styles.input} required />
            </div>
          </div>

          <div style={styles.field}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
              <input type="checkbox" checked={isOnline} onChange={e => setIsOnline(e.target.checked)} />
              Monitoria Online
            </label>
          </div>

          {isOnline ? (
            <div style={styles.field}>
              <label>Link da Reunião</label>
              <input type="url" placeholder="Ex: https://meet.google.com/..." value={linkOnline} onChange={e => setLinkOnline(e.target.value)} style={styles.input} required={isOnline} />
            </div>
          ) : (
            <div style={styles.row}>
              <div style={styles.field}>
                <label>Prédio</label>
                <input type="text" placeholder="Ex: LINF, CIC" value={predio} onChange={e => setPredio(e.target.value)} style={styles.input} required={!isOnline} />
              </div>
              <div style={styles.field}>
                <label>Sala</label>
                <input type="text" placeholder="Ex: 105, 201" value={sala} onChange={e => setSala(e.target.value)} style={styles.input} required={!isOnline} />
              </div>
            </div>
          )}

          <div style={styles.footer}>
            <button type="button" onClick={onClose} style={styles.btnCancel}>Cancelar</button>
            <button type="submit" style={styles.btnSubmit}>Salvar Horário</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed' as const, top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    display: 'flex', justifyContent: 'center', alignItems: 'center',
    zIndex: 1000,
    backdropFilter: 'blur(4px)'
  },
  modal: {
    backgroundColor: '#202024', padding: '2rem', borderRadius: '8px',
    width: '100%', maxWidth: '500px', border: '1px solid #323238',
    boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
  },
  header: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'
  },
  closeBtn: {
    background: 'none', border: 'none', color: '#a8a8b3', fontSize: '1.2rem', cursor: 'pointer'
  },
  form: {
    display: 'flex', flexDirection: 'column' as const, gap: '1rem'
  },
  row: {
    display: 'flex', gap: '1rem'
  },
  field: {
    display: 'flex', flexDirection: 'column' as const, gap: '0.5rem', flex: 1
  },
  input: {
    backgroundColor: '#121214', border: '1px solid #323238', borderRadius: '4px',
    padding: '0.75rem', color: '#e1e1e6', fontSize: '1rem'
  },
  footer: {
    display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1.5rem'
  },
  btnCancel: {
    background: 'transparent', border: '1px solid #323238', color: '#e1e1e6',
    padding: '0.75rem 1.5rem', borderRadius: '4px', cursor: 'pointer'
  },
  btnSubmit: {
    backgroundColor: '#8257e5', border: 'none', color: '#fff', fontWeight: 'bold',
    padding: '0.75rem 1.5rem', borderRadius: '4px', cursor: 'pointer'
  }
};
