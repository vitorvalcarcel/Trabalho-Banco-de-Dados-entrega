import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Avatar } from '../ui/Avatar';

export function Navbar(): JSX.Element {
  /*
    Objetivo: Barra de navegação principal com logo, links e menu do usuário.
    Lógica:
    - Usa useAuth() para exibir nome e foto do usuário logado.
    - Links: Dashboard, Calendário, Fórum, Agendamentos.
    - Se isProfessor ou isAdmin: exibe link para painel Admin.
    - Menu dropdown com: Meu Perfil, Configurações, Sair.
    - Responsivo: colapsa em hamburguer menu em telas menores.
  */
  const { usuario, logout, isProfessor, isAdmin } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const styles = {
    nav: {
      display: 'flex',
      alignItems: 'center',
      padding: '0 3rem',
      height: '80px',
      backgroundColor: 'rgba(18, 18, 20, 0.7)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
      position: 'sticky' as const,
      top: 0,
      zIndex: 100,
      color: '#e1e1e6',
      justifyContent: 'space-between',
      boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)',
    },
    brand: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      textDecoration: 'none',
      color: '#ffffff',
      fontWeight: '800',
      fontSize: '1.4rem',
      letterSpacing: '-0.02em',
    },
    brandText: {
      color: '#00b37e',
    },
    menu: {
      display: 'flex',
      alignItems: 'center',
      gap: '2rem',
      listStyle: 'none',
      margin: 0,
      padding: 0,
    },
    link: {
      color: '#a8a8b3',
      textDecoration: 'none',
      fontSize: '0.95rem',
      fontWeight: 500,
      transition: 'color 0.2s ease, transform 0.2s ease',
      cursor: 'pointer',
    },
    userSection: {
      position: 'relative' as const,
      display: 'flex',
      alignItems: 'center',
      gap: '1rem',
      cursor: 'pointer',
      padding: '0.4rem 0.8rem',
      borderRadius: '2rem',
      transition: 'background-color 0.2s ease',
      backgroundColor: dropdownOpen ? 'rgba(255,255,255,0.05)' : 'transparent',
    },
    dropdown: {
      position: 'absolute' as const,
      top: 'calc(100% + 10px)',
      right: 0,
      width: '200px',
      display: dropdownOpen ? 'block' : 'none',
      overflow: 'hidden',
      zIndex: 101,
      animation: 'fadeIn 0.2s ease-out forwards',
    },
    dropdownItem: {
      display: 'block',
      padding: '0.8rem 1.2rem',
      color: '#e1e1e6',
      textDecoration: 'none',
      fontSize: '0.95rem',
      transition: 'background-color 0.2s',
      border: 'none',
      background: 'transparent',
      width: '100%',
      textAlign: 'left' as const,
      cursor: 'pointer',
    }
  };

  return (
    <nav style={styles.nav}>
      <Link to="/dashboard" style={styles.brand}>
        {/* Espaço para a Logo livre sem fundo de caixa */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img src="/logo_unb.png" alt="UnB" style={{ height: '36px', width: 'auto', objectFit: 'contain' }} onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.parentElement!.innerHTML = '<span style="font-size: 1.5rem; color: #00b37e;">🎓</span>'; }} />
        </div>
        <span style={{ color: '#fff' }}>
          UnB<span style={{ fontWeight: 400, color: '#e1e1e6' }}>Monitorias</span>
        </span>
      </Link>

      {usuario && (
        <ul style={styles.menu}>
          <li>
            <Link to="/dashboard" style={styles.link} onMouseOver={(e) => e.currentTarget.style.color = '#fff'} onMouseOut={(e) => e.currentTarget.style.color = '#a8a8b3'}>Dashboard</Link>
          </li>
          <li>
            <Link to="/calendario" style={styles.link} onMouseOver={(e) => e.currentTarget.style.color = '#00b37e'} onMouseOut={(e) => e.currentTarget.style.color = '#a8a8b3'}>Calendário</Link>
          </li>
          <li>
            <Link to="/forum" style={styles.link} onMouseOver={(e) => e.currentTarget.style.color = '#eba417'} onMouseOut={(e) => e.currentTarget.style.color = '#a8a8b3'}>Fórum de Dúvidas</Link>
          </li>
          <li>
            <Link to="/disciplinas" style={styles.link} onMouseOver={(e) => e.currentTarget.style.color = '#3b82f6'} onMouseOut={(e) => e.currentTarget.style.color = '#a8a8b3'}>Disciplinas</Link>
          </li>
          <li>
            <Link to="/agendamentos" style={styles.link} onMouseOver={(e) => e.currentTarget.style.color = '#8257e5'} onMouseOut={(e) => e.currentTarget.style.color = '#a8a8b3'}>Agendamentos</Link>
          </li>
          {(isProfessor || isAdmin) && (
            <li>
              <Link to="/admin" style={{ ...styles.link, color: '#996dff', fontWeight: 600 }} onMouseOver={(e) => e.currentTarget.style.filter = 'brightness(1.2)'} onMouseOut={(e) => e.currentTarget.style.filter = 'none'}>Painel Admin</Link>
            </li>
          )}
        </ul>
      )}

      {usuario ? (
        <div style={styles.userSection} onClick={() => setDropdownOpen(!dropdownOpen)}>
          <span style={{ fontSize: '0.95rem', fontWeight: 600, color: '#fff' }}>{usuario.nome.split(' ')[0]}</span>
          <Avatar usuarioId={usuario.id} nome={usuario.nome} tamanho="sm" temFoto={usuario.tem_foto} />
          
          {/* Dropdown com estilo glass-card do premium.css */}
          <div className="glass-card" style={styles.dropdown} onMouseLeave={() => setDropdownOpen(false)}>
            <div style={{ padding: '0.5rem' }}>
              <Link to="/perfil" style={styles.dropdownItem} onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'} onClick={() => setDropdownOpen(false)}>Meu Perfil</Link>
              <button style={{ ...styles.dropdownItem, color: '#f75a68' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(247, 90, 104, 0.1)'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'} onClick={handleLogout}>Sair</button>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <Link to="/login" style={{ ...styles.link, color: '#00b37e', fontWeight: 600 }}>Entrar</Link>
        </div>
      )}
    </nav>
  );
}

