import { useState } from 'react';
import * as usuarioService from '../services/usuario.service';
import { useAuthStore } from '../store/auth.store';

export function useUploadFoto(): {
  upload: (arquivo: File) => Promise<void>;
  isUploading: boolean;
  preview: string | null;
  setPreview: (url: string | null) => void;
} {
  /*
    Objetivo: Hook para gerenciar o upload de foto de perfil com preview local.
    Lógica:
    - preview: URL temporária criada via URL.createObjectURL() para preview antes do envio.
    - upload(): chama usuario.service.uploadFotoPerfil(), atualiza o usuário no store, limpa preview.
  */
  const [preview, setPreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const setUsuario = useAuthStore((state) => state.setUsuario);

  const upload = async (arquivo: File) => {
    setIsUploading(true);
    try {
      const usuarioAtualizado = await usuarioService.uploadFotoPerfil(arquivo);
      setUsuario(usuarioAtualizado);
      setPreview(null);
    } catch (error) {
      throw error;
    } finally {
      setIsUploading(false);
    }
  };

  return { upload, isUploading, preview, setPreview };
}

