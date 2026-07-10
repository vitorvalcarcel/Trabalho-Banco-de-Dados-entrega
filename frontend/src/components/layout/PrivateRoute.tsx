import { Navigate, Outlet } from 'react-router-dom';
import { PapelUsuario } from '../../types';
import { useAuth } from '../../hooks/useAuth';

interface PrivateRouteProps {
  allowedRoles?: PapelUsuario[];
}

export function PrivateRoute({ allowedRoles }: PrivateRouteProps): JSX.Element {
  /*
    Objetivo: HOC que protege rotas autenticadas e por papel.
    Lógica:
    - Verifica isAuthenticated via useAuth(). Se não autenticado, redireciona para /login.
    - Se allowedRoles fornecido, verifica se o papel do usuário está na lista.
    - Se sem permissão, redireciona para /dashboard com toast de erro.
    - Se autenticado e autorizado, renderiza <Outlet />.
  */
  const { isAuthenticated, usuario, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', backgroundColor: '#121214', color: '#e1e1e6' }}>
        Carregando...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && usuario && !allowedRoles.includes(usuario.papel)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

