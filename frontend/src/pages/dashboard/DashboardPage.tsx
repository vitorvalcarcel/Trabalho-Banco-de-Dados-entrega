import { useAuth } from '../../hooks/useAuth';
import { Link } from 'react-router-dom';

export function DashboardPage(): JSX.Element {
  const { usuario } = useAuth();

  if (!usuario) {
    return <div style={{ color: '#e1e1e6', textAlign: 'center', marginTop: '2rem' }}>Usuário não autenticado.</div>;
  }

  const getRoleBadgeClass = (role: string) => {
    switch(role.toUpperCase()) {
      case 'MONITOR': return 'badge badge-primary';
      case 'PROFESSOR': return 'badge badge-warning';
      case 'COORDENADOR': return 'badge badge-danger';
      default: return 'badge badge-success';
    }
  };

  return (
    <div className="fade-in" style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '2rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <h1 style={{ fontSize: '2.8rem', fontWeight: '800', background: 'linear-gradient(135deg, #fff 0%, #a8a8b3 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', letterSpacing: '-0.03em' }}>
            Olá, {usuario.nome}!
          </h1>
          <p style={{ color: 'var(--text-muted, #a8a8b3)', fontSize: '1.15rem', fontWeight: '400' }}>
            Bem-vindo ao Sistema de Gestão de Monitorias da UnB.
          </p>
          <div style={{ marginTop: '0.5rem' }}>
            <span className={getRoleBadgeClass(usuario.papel)}>{usuario.papel}</span>
          </div>
        </div>
        
        {/* Espaço reservado para a logo */}
        <div className="fade-in" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255, 255, 255, 0.03)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--glass-border)' }}>
          <img src="/logo_unb.png" alt="Logo UnB" style={{ height: '80px', objectFit: 'contain', filter: 'drop-shadow(0px 4px 12px rgba(0,0,0,0.3))' }} />
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem' }}>
        {/* Card 1: Calendário (Verde) */}
        <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', borderTop: '4px solid #04d361', background: 'linear-gradient(180deg, rgba(4, 211, 97, 0.05) 0%, rgba(32, 32, 36, 0.6) 100%)' }}>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#04d361' }}>
            <div style={{ padding: '8px', background: 'rgba(4, 211, 97, 0.15)', borderRadius: '8px', display: 'flex' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            </div>
            Calendário de Monitorias
          </h3>
          <p style={{ fontSize: '1rem', color: 'var(--text-muted, #a8a8b3)', lineHeight: '1.6', flex: 1 }}>
            Visualize a grade semanal completa de todas as disciplinas com monitorias ativas e encontre os locais de atendimento presenciais ou links de reuniões remotas.
          </p>
          <Link to="/calendario" style={{ textDecoration: 'none', textAlign: 'center', marginTop: 'auto', background: 'linear-gradient(135deg, #04d361 0%, #03a64d 100%)', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '8px', fontWeight: 'bold', boxShadow: '0 4px 15px rgba(4, 211, 97, 0.3)' }}>
            Ver Horários
          </Link>
        </div>

        {/* Card 2: Fórum (Amarelo) */}
        <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', borderTop: '4px solid #eba417', background: 'linear-gradient(180deg, rgba(235, 164, 23, 0.05) 0%, rgba(32, 32, 36, 0.6) 100%)' }}>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#eba417' }}>
            <div style={{ padding: '8px', background: 'rgba(235, 164, 23, 0.15)', borderRadius: '8px', display: 'flex' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
            </div>
            Fórum de Dúvidas
          </h3>
          <p style={{ fontSize: '1rem', color: 'var(--text-muted, #a8a8b3)', lineHeight: '1.6', flex: 1 }}>
            Participe das discussões das matérias em que você está matriculado. Faça perguntas, ajude outros alunos e tenha suas dúvidas respondidas por monitores e professores.
          </p>
          <Link to="/forum" style={{ textDecoration: 'none', textAlign: 'center', marginTop: 'auto', background: 'linear-gradient(135deg, #eba417 0%, #c48810 100%)', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '8px', fontWeight: 'bold', boxShadow: '0 4px 15px rgba(235, 164, 23, 0.3)' }}>
            Acessar Fóruns
          </Link>
        </div>

        {/* Card 3: Agendamentos (Roxo/Azul) */}
        <div className="glass-card" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', borderTop: '4px solid #8257e5', background: 'linear-gradient(180deg, rgba(130, 87, 229, 0.05) 0%, rgba(32, 32, 36, 0.6) 100%)' }}>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#996dff' }}>
            <div style={{ padding: '8px', background: 'rgba(130, 87, 229, 0.15)', borderRadius: '8px', display: 'flex' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            </div>
            Meus Agendamentos
          </h3>
          <p style={{ fontSize: '1rem', color: 'var(--text-muted, #a8a8b3)', lineHeight: '1.6', flex: 1 }}>
            Gerencie suas solicitações de atendimento individual. Se você for monitor, gerencie seus slots disponíveis para atendimento e responda as solicitações recebidas.
          </p>
          <Link to="/agendamentos" style={{ textDecoration: 'none', textAlign: 'center', marginTop: 'auto', background: 'linear-gradient(135deg, #8257e5 0%, #633bbc 100%)', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '8px', fontWeight: 'bold', boxShadow: '0 4px 15px rgba(130, 87, 229, 0.3)' }}>
            Gerenciar
          </Link>
        </div>
      </div>
    </div>
  );
}
