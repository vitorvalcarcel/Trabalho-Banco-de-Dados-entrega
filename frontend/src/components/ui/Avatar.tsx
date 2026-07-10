import { useState } from 'react';
import { getFotoPerfilUrl } from '../../services/usuario.service';

interface AvatarProps {
  usuarioId: string;
  nome: string;
  tamanho?: 'sm' | 'md' | 'lg';
  temFoto?: boolean;
}

export function Avatar({ usuarioId, nome, tamanho = 'md', temFoto = false }: AvatarProps): JSX.Element {
  /*
    Objetivo: Exibe a foto de perfil circular de um usuário.
    Props:
    - usuarioId: string — ID do usuário para montar a URL da foto.
    - nome: string — Nome para fallback com iniciais se não houver foto.
    - tamanho: 'sm' | 'md' | 'lg' — Tamanho do avatar.
    Lógica:
    - Usa getFotoPerfilUrl(usuarioId) como src do <img>.
    - onError: exibe div com iniciais do nome e cor gerada via hash do nome.
  */
  const [hasError, setHasError] = useState(!temFoto);

  const obterIniciais = (str: string) => {
    const partes = str.trim().split(/\s+/);
    if (partes.length > 1 && partes[0] && partes[partes.length - 1]) {
      return `${partes[0].charAt(0)}${partes[partes.length - 1].charAt(0)}`.toUpperCase();
    }
    return str.charAt(0).toUpperCase();
  };

  const gerarCor = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const cores = ['#00b37e', '#8257e5', '#f75a68', '#ff9000', '#00875f', '#1b1b1f'];
    const index = Math.abs(hash) % cores.length;
    return cores[index];
  };

  const iniciais = obterIniciais(nome);
  const corFundo = gerarCor(nome);

  // Tamanhos em pixels para o CSS inline do contêiner circular
  const dimensoes = {
    sm: '32px',
    md: '48px',
    lg: '96px',
  };

  const styles = {
    container: {
      width: dimensoes[tamanho],
      height: dimensoes[tamanho],
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      backgroundColor: corFundo,
      color: '#ffffff',
      fontSize: tamanho === 'lg' ? '32px' : tamanho === 'md' ? '18px' : '12px',
      fontWeight: 'bold',
      userSelect: 'none' as const,
      border: '2px solid #323238',
    },
    img: {
      width: '100%',
      height: '100%',
      objectFit: 'cover' as const,
    }
  };

  return (
    <div style={styles.container}>
      {!hasError ? (
        <img
          src={getFotoPerfilUrl(usuarioId)}
          alt={nome}
          style={styles.img}
          onError={() => setHasError(true)}
        />
      ) : (
        <span>{iniciais}</span>
      )}
    </div>
  );
}

