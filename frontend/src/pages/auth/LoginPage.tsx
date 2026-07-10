import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const loginSchema = z.object({
  email: z.string().email({ message: 'Insira um e-mail válido' }),
  senha: z.string().min(1, { message: 'A senha é obrigatória' }),
});

type LoginData = z.infer<typeof loginSchema>;

export function LoginPage(): JSX.Element {
  /*
    Objetivo: Página de login com formulário de email e senha.
    Lógica:
    - Usa react-hook-form com validação Zod.
    - Em onSubmit: chama useAuth().login(). Em caso de erro, exibe mensagem.
    - Se isAuthenticated, redireciona para /dashboard.
    - Link para página de cadastro.
  */
  const { login, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (data: LoginData) => {
    setErrorMessage(null);
    try {
      await login(data.email, data.senha);
      navigate('/dashboard');
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      setErrorMessage(detail || 'Erro ao realizar login. Verifique suas credenciais.');
    }
  };

  const styles = {
    container: {
      display: 'flex',
      minHeight: '100vh',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#121214',
      padding: '1rem',
      color: '#e1e1e6',
    },
    card: {
      width: '100%',
      maxWidth: '420px',
      backgroundColor: '#202024',
      borderRadius: '8px',
      padding: '2.5rem',
      border: '1px solid #323238',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
    },
    title: {
      fontSize: '1.75rem',
      fontWeight: 'bold',
      textAlign: 'center' as const,
      marginBottom: '0.5rem',
    },
    subtitle: {
      fontSize: '0.9rem',
      color: '#a8a8b3',
      textAlign: 'center' as const,
      marginBottom: '2rem',
    },
    form: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '1.25rem',
    },
    fieldGroup: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '0.5rem',
    },
    label: {
      fontSize: '0.9rem',
      fontWeight: 500,
      color: '#e1e1e6',
    },
    input: {
      backgroundColor: '#121214',
      border: '1px solid #323238',
      borderRadius: '4px',
      padding: '0.75rem 1rem',
      color: '#e1e1e6',
      fontSize: '0.95rem',
      outline: 'none',
      transition: 'border-color 0.2s',
    },
    inputError: {
      borderColor: '#f75a68',
    },
    errorText: {
      color: '#f75a68',
      fontSize: '0.8rem',
      marginTop: '0.25rem',
    },
    button: {
      backgroundColor: '#00b37e',
      color: '#ffffff',
      border: 'none',
      borderRadius: '4px',
      padding: '0.85rem',
      fontSize: '1rem',
      fontWeight: 'bold',
      cursor: 'pointer',
      transition: 'background-color 0.2s',
      marginTop: '0.5rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonDisabled: {
      backgroundColor: '#00875f',
      cursor: 'not-allowed',
      opacity: 0.7,
    },
    footerText: {
      textAlign: 'center' as const,
      fontSize: '0.9rem',
      color: '#a8a8b3',
      marginTop: '2rem',
    },
    link: {
      color: '#00b37e',
      textDecoration: 'none',
      fontWeight: 'bold',
    },
    alert: {
      backgroundColor: 'rgba(247, 90, 104, 0.1)',
      border: '1px solid #f75a68',
      color: '#f75a68',
      borderRadius: '4px',
      padding: '0.75rem 1rem',
      fontSize: '0.85rem',
      textAlign: 'center' as const,
      marginBottom: '1rem',
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>🎓 UnB Monitorias</h2>
        <p style={styles.subtitle}>Entre com sua conta acadêmica</p>

        {errorMessage && (
          <div style={styles.alert}>
            {errorMessage}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>E-mail</label>
            <input
              type="email"
              placeholder="seu.email@aluno.unb.br"
              style={{
                ...styles.input,
                ...(errors.email ? styles.inputError : {}),
              }}
              {...register('email')}
            />
            {errors.email && <span style={styles.errorText}>{errors.email.message}</span>}
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Senha</label>
            <input
              type="password"
              placeholder="Sua senha"
              style={{
                ...styles.input,
                ...(errors.senha ? styles.inputError : {}),
              }}
              {...register('senha')}
            />
            {errors.senha && <span style={styles.errorText}>{errors.senha.message}</span>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              ...styles.button,
              ...(isLoading ? styles.buttonDisabled : {}),
            }}
          >
            {isLoading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <p style={styles.footerText}>
          Não tem uma conta?{' '}
          <Link to="/cadastro" style={styles.link}>
            Cadastre-se
          </Link>
        </p>
      </div>
    </div>
  );
}

