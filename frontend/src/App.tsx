import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import { useAuthStore } from './store/auth.store';
import { PrivateRoute } from './components/layout/PrivateRoute';
import { Navbar } from './components/layout/Navbar';

import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { DashboardPage } from './pages/dashboard/DashboardPage';
import { PerfilPage } from './pages/perfil/PerfilPage';

import { CalendarioPage } from './pages/calendario/CalendarioPage';
import { AgendamentosPage } from './pages/agendamentos/AgendamentosPage';
import { AdminPage } from './pages/admin/AdminPage';
import { DisciplinasPage } from './pages/disciplinas/DisciplinasPage';
import { ForumPage } from './pages/forum/ForumPage';
import { TopicoDetailPage } from './pages/forum/PerguntaDetailPage';

function LayoutPrivado() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', backgroundColor: '#121214' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
    </div>
  );
}

// A página AgendamentosPage já obtém o papel internamente via useAuth()
function App() {
  const inicializarAuth = useAuthStore((state) => state.inicializarAuth);

  useEffect(() => {
    inicializarAuth();
  }, [inicializarAuth]);

  return (
    <Router>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#202024',
            color: '#e1e1e6',
            border: '1px solid #323238'
          }
        }}
      />
      <Routes>
        {/* Rotas Públicas */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<RegisterPage />} />

        {/* Rotas Privadas Protegidas */}
        <Route element={<PrivateRoute />}>
          <Route element={<LayoutPrivado />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/perfil" element={<PerfilPage />} />

            {/* ── Etapa 2: Telas implementadas ── */}
            <Route path="/calendario" element={<CalendarioPage />} />
            <Route path="/agendamentos" element={<AgendamentosPage />} />

            {/* Painel do Professor */}
            <Route path="/admin" element={<AdminPage />} />

            {/* FÓRUM — ativo */}
            <Route path="/forum" element={<ForumPage />} />
            <Route path="/forum/:id" element={<TopicoDetailPage />} />

            {/* Outros stubs */}
            <Route path="/disciplinas" element={<DisciplinasPage />} />
          </Route>
        </Route>

        {/* Rota Padrão */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
