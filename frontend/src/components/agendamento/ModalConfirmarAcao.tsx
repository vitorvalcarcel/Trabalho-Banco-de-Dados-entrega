interface ModalConfirmarAcaoProps {
  titulo: string;
  mensagem: string;
  textoConfirmar?: string;
  corConfirmar?: 'primary' | 'danger' | 'success';
  onConfirm: () => void;
  onCancel: () => void;
}

export function ModalConfirmarAcao({ titulo, mensagem, textoConfirmar = 'Confirmar', corConfirmar = 'primary', onConfirm, onCancel }: ModalConfirmarAcaoProps): JSX.Element {
  
  const getButtonClass = () => {
    if (corConfirmar === 'danger') return 'btn-outline'; // Idealmente teríamos btn-danger, mas vamos usar outline com style inline para simplificar o mock
    return 'btn-premium';
  };

  const getButtonStyle = () => {
    if (corConfirmar === 'danger') return { borderColor: 'var(--danger)', color: 'var(--danger)' };
    if (corConfirmar === 'success') return { background: 'var(--success)' };
    return {};
  };

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999
    }}>
      <div className="glass-card fade-in" style={{ padding: '2rem', maxWidth: '400px', width: '90%' }}>
        <h3 style={{ margin: '0 0 1rem 0', color: 'var(--text-main)', fontSize: '1.25rem' }}>{titulo}</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: 1.5 }}>{mensagem}</p>
        
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
          <button className="btn-outline" onClick={onCancel}>Cancelar</button>
          <button 
            className={getButtonClass()} 
            style={getButtonStyle()}
            onClick={() => { onConfirm(); onCancel(); }}
          >
            {textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}
