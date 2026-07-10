import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../../services/api';

const registerSchema = z.object({
  nome: z.string().min(3, { message: 'Nome deve ter no mínimo 3 caracteres' }),
  email: z.string().email({ message: 'E-mail inválido' }),
  senha: z.string().min(8, { message: 'A senha deve ter no mínimo 8 caracteres' }),
  confirmarSenha: z.string(),
  matricula_unb: z.string().optional().refine((val) => !val || /^\d{9}$/.test(val), {
    message: 'A matrícula deve conter exatamente 9 dígitos numéricos',
  }),
  papel: z.enum(['ALUNO', 'MONITOR', 'PROFESSOR'], {
    errorMap: () => ({ message: 'Selecione um papel válido' }),
  }),
}).refine((data) => data.senha === data.confirmarSenha, {
  message: 'As senhas não coincidem',
  path: ['confirmarSenha'],
});

type RegisterData = z.infer<typeof registerSchema>;

export function RegisterPage(): JSX.Element {
  const navigate = useNavigate();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      papel: 'ALUNO',
    }
  });

  const onSubmit = async (data: RegisterData) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsLoading(true);
    try {
      const payload = {
        nome: data.nome,
        email: data.email,
        senha: data.senha,
        matricula_unb: data.matricula_unb || null,
        papel: data.papel,
      };
      await api.post('/usuarios', payload);
      setSuccessMessage('Cadastro realizado com sucesso! Redirecionando...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error: any) {
      const detail = error.response?.data?.detail;
      setErrorMessage(detail || 'Erro ao realizar o cadastro. Tente novamente.');
    } finally {
      setIsLoading(false);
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
      maxWidth: '460px',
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
    select: {
      backgroundColor: '#121214',
      border: '1px solid #323238',
      borderRadius: '4px',
      padding: '0.75rem 1rem',
      color: '#e1e1e6',
      fontSize: '0.95rem',
      outline: 'none',
      cursor: 'pointer',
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
    },
    successAlert: {
      backgroundColor: 'rgba(0, 179, 126, 0.1)',
      border: '1px solid #00b37e',
      color: '#00b37e',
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
        <h2 style={styles.title}>🎓 Criar Conta</h2>
        <p style={styles.subtitle}>Cadastre-se no Sistema de Monitorias UnB</p>

        {errorMessage && <div style={styles.alert}>{errorMessage}</div>}
        {successMessage && <div style={styles.successAlert}>{successMessage}</div>}

        <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
          <div style={styles.fieldGroup}>
            <label style={styles.label}>Nome Completo</label>
            <input
              type="text"
              placeholder="Seu nome"
              style={{
                ...styles.input,
                ...(errors.nome ? styles.inputError : {}),
              }}
              {...register('nome')}
            />
            {errors.nome && <span style={styles.errorText}>{errors.nome.message}</span>}
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>E-mail</label>
            <input
              type="email"
              placeholder="seu.email@unb.br"
              style={{
                ...styles.input,
                ...(errors.email ? styles.inputError : {}),
              }}
              {...register('email')}
            />
            {errors.email && <span style={styles.errorText}>{errors.email.message}</span>}
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Matrícula da UnB (Opcional)</label>
            <input
              type="text"
              placeholder="Ex: 221000123"
              style={{
                ...styles.input,
                ...(errors.matricula_unb ? styles.inputError : {}),
              }}
              {...register('matricula_unb')}
            />
            {errors.matricula_unb && <span style={styles.errorText}>{errors.matricula_unb.message}</span>}
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Tipo de Perfil</label>
            <select
              style={styles.select}
              {...register('papel')}
            >
              <option value="ALUNO">Aluno</option>
              <option value="MONITOR">Monitor</option>
              <option value="PROFESSOR">Professor</option>
            </select>
            {errors.papel && <span style={styles.errorText}>{errors.papel.message}</span>}
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Senha</label>
            <input
              type="password"
              placeholder="Mínimo 8 caracteres"
              style={{
                ...styles.input,
                ...(errors.senha ? styles.inputError : {}),
              }}
              {...register('senha')}
            />
            {errors.senha && <span style={styles.errorText}>{errors.senha.message}</span>}
          </div>

          <div style={styles.fieldGroup}>
            <label style={styles.label}>Confirmar Senha</label>
            <input
              type="password"
              placeholder="Confirme sua senha"
              style={{
                ...styles.input,
                ...(errors.confirmarSenha ? styles.inputError : {}),
              }}
              {...register('confirmarSenha')}
            />
            {errors.confirmarSenha && <span style={styles.errorText}>{errors.confirmarSenha.message}</span>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            style={{
              ...styles.button,
              ...(isLoading ? styles.buttonDisabled : {}),
            }}
          >
            {isLoading ? 'Cadastrando...' : 'Cadastrar'}
          </button>
        </form>

        <p style={styles.footerText}>
          Já tem uma conta?{' '}
          <Link to="/login" style={styles.link}>
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
