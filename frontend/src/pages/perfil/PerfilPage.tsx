import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { useUploadFoto } from '../../hooks/useUploadFoto';
import { Avatar } from '../../components/ui/Avatar';
import * as usuarioService from '../../services/usuario.service';

const perfilSchema = z.object({
  nome: z.string().min(3, { message: 'Nome deve ter no mínimo 3 caracteres' }),
});

type PerfilData = z.infer<typeof perfilSchema>;

export function PerfilPage(): JSX.Element {
  /*
    Objetivo: Página completa de perfil do usuário com foto, dados e edição.
    Seções:
    1. Foto de perfil: exibe Avatar grande com botão "Alterar foto".
       - Abre input file. Preview local antes do upload.
       - Botão confirmar chama useUploadFoto().upload().
    2. Dados pessoais: formulário pré-preenchido com nome, email, telefone.
       - Botão "Salvar" chama PATCH /usuarios/me.
    3. Segurança: formulário de troca de senha.
    4. Informações do sistema: papel, data de cadastro, matrícula UnB (somente leitura).
  */
  const { usuario, setUsuario } = useAuth();
  const { upload, isUploading, preview, setPreview } = useUploadFoto();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PerfilData>({
    resolver: zodResolver(perfilSchema),
    defaultValues: {
      nome: usuario?.nome || '',
    },
  });

  if (!usuario) {
    return <div style={{ color: '#e1e1e6', textAlign: 'center', marginTop: '2rem' }}>Usuário não carregado.</div>;
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('A imagem deve ter no máximo 5MB');
        return;
      }
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleConfirmPhoto = async () => {
    if (selectedFile) {
      try {
        await upload(selectedFile);
        toast.success('Foto de perfil atualizada com sucesso!');
        setSelectedFile(null);
      } catch (error) {
        toast.error('Erro ao fazer upload da imagem.');
      }
    }
  };

  const handleCancelPhoto = () => {
    setPreview(null);
    setSelectedFile(null);
  };

  const onSubmit = async (data: PerfilData) => {
    setIsSaving(true);
    try {
      const payload = {
        nome: data.nome,
      };
      const usuarioAtualizado = await usuarioService.atualizarPerfil(payload);
      setUsuario(usuarioAtualizado);
      toast.success('Dados atualizados com sucesso!');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Erro ao salvar alterações.');
    } finally {
      setIsSaving(false);
    }
  };

  const styles = {
    container: {
      padding: '3rem 2rem',
      maxWidth: '1000px',
      margin: '0 auto',
      color: '#e1e1e6',
      display: 'grid',
      gridTemplateColumns: '300px 1fr',
      gap: '2.5rem',
      animation: 'fadeIn 0.5s ease-out forwards',
    },
    leftCol: {
      display: 'flex',
      flexDirection: 'column' as const,
      alignItems: 'center',
      gap: '1.5rem',
      height: 'fit-content',
      padding: '2.5rem 2rem',
    },
    rightCol: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '2.5rem',
      padding: '2.5rem 3rem',
    },
    title: {
      fontSize: '1.6rem',
      fontWeight: '800',
      borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
      paddingBottom: '1rem',
      marginBottom: '1.5rem',
      color: '#fff',
    },
    form: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '1.5rem',
    },
    fieldGroup: {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '0.6rem',
    },
    label: {
      fontSize: '0.95rem',
      fontWeight: 600,
      color: '#a8a8b3',
    },
    input: {
      backgroundColor: 'rgba(18, 18, 20, 0.5)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '8px',
      padding: '0.85rem 1.2rem',
      color: '#e1e1e6',
      fontSize: '1rem',
      outline: 'none',
      transition: 'all 0.2s ease',
      boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)',
    },
    button: {
      background: 'linear-gradient(135deg, #00b37e 0%, #00e0a1 100%)',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      padding: '0.85rem 2rem',
      fontSize: '1rem',
      fontWeight: 'bold',
      cursor: 'pointer',
      alignSelf: 'flex-start',
      transition: 'filter 0.2s ease, transform 0.2s ease',
      boxShadow: '0 4px 12px rgba(0, 179, 126, 0.2)',
      marginTop: '1rem',
    },
    btnSecundario: {
      backgroundColor: 'rgba(255, 255, 255, 0.05)',
      color: '#e1e1e6',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '6px',
      padding: '0.6rem 1.2rem',
      fontSize: '0.9rem',
      fontWeight: 600,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    },
    sysInfo: {
      width: '100%',
      backgroundColor: 'rgba(130, 87, 229, 0.1)',
      border: '1px solid rgba(130, 87, 229, 0.2)',
      padding: '1rem',
      borderRadius: '8px',
      fontSize: '0.9rem',
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '0.5rem',
      textAlign: 'center' as const,
      color: '#e1e1e6',
      fontWeight: 500,
    }
  };

  return (
    <div style={styles.container}>
      {/* Coluna Esquerda: Foto e Info Estática */}
      <div className="glass-card" style={styles.leftCol}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#fff' }}>Foto de Perfil</h3>
        
        {preview ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', marginTop: '1rem' }}>
            <img src={preview} alt="Preview" style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '3px solid #00b37e', boxShadow: '0 4px 14px rgba(0,179,126,0.3)' }} />
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <button onClick={handleConfirmPhoto} disabled={isUploading} style={{ ...styles.btnSecundario, backgroundColor: '#00b37e', color: '#fff', border: 'none' }} onMouseOver={(e) => e.currentTarget.style.filter = 'brightness(1.1)'} onMouseOut={(e) => e.currentTarget.style.filter = 'none'}>
                {isUploading ? 'Salvando...' : 'Confirmar'}
              </button>
              <button onClick={handleCancelPhoto} style={styles.btnSecundario} onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}>Cancelar</button>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', marginTop: '1rem' }}>
            <div style={{ boxShadow: '0 8px 24px rgba(0,0,0,0.2)', borderRadius: '50%' }}>
              <Avatar usuarioId={usuario.id} nome={usuario.nome} tamanho="lg" temFoto={usuario.tem_foto} />
            </div>
            <button onClick={() => fileInputRef.current?.click()} style={styles.btnSecundario} onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}>
              Alterar Foto
            </button>
          </div>
        )}

        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} />

        <div style={{ ...styles.sysInfo, marginTop: '1rem' }}>
          <div>Tipo de Usuário</div>
          <div style={{ color: '#8257e5', fontWeight: 'bold', fontSize: '1.1rem', letterSpacing: '0.05em' }}>{usuario.papel}</div>
        </div>
      </div>

      {/* Coluna Direita: Formulário de Dados Cadastrais */}
      <div className="glass-card" style={styles.rightCol}>
        <div>
          <h2 style={styles.title}>Dados Pessoais</h2>
          <form onSubmit={handleSubmit(onSubmit)} style={styles.form}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Nome Completo</label>
              <input type="text" style={styles.input} {...register('nome')} onFocus={(e) => e.currentTarget.style.borderColor = '#00b37e'} onBlur={(e) => e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)'} />
              {errors.nome && <span style={{ color: '#f75a68', fontSize: '0.85rem', marginTop: '0.2rem' }}>{errors.nome.message}</span>}
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>E-mail (Não Editável)</label>
              <input type="email" value={usuario.email} disabled style={{ ...styles.input, backgroundColor: 'rgba(0,0,0,0.2)', color: '#737380', cursor: 'not-allowed', border: '1px solid transparent' }} />
            </div>

            <button type="submit" disabled={isSaving} style={styles.button} onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-2px)'} onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
              {isSaving ? 'Salvando...' : 'Salvar Alterações'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

