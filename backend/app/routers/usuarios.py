from uuid import UUID
from typing import List, Optional
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.usuario import UsuarioCreate, UsuarioRead, UsuarioUpdate, UsuarioComFotoRead
from app.models.usuario import Usuario
from app.core.dependencies import get_current_user, get_current_admin
from app.crud import usuario as crud_usuario
from app.services import imagem_service

router = APIRouter(prefix="/usuarios", tags=["Usuários"])

@router.post("/", response_model=UsuarioRead, status_code=201)
async def criar_usuario(dados: UsuarioCreate, db: Session = Depends(get_db)):
    """Objetivo: Registra um novo usuário no sistema."""
    return crud_usuario.create_usuario(db, dados)

@router.get("/me", response_model=UsuarioRead)
async def meu_perfil(current_user: Usuario = Depends(get_current_user)):
    """Objetivo: Retorna os dados do perfil do usuário autenticado."""
    # O model_dump do pydantic cuidará da formatação e da property tem_foto
    # Como `tem_foto` não existe no model SQLAlchemy, vamos precisar passá-lo manualmente ou confiar no from_attributes
    # A classe UsuarioRead precisará saber se tem foto.
    # Vamos adicionar tem_foto=True ou False
    setattr(current_user, 'tem_foto', current_user.foto_perfil is not None)
    return current_user

@router.patch("/me", response_model=UsuarioRead)
async def atualizar_meu_perfil(dados: UsuarioUpdate, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Objetivo: Atualiza campos do perfil do usuário autenticado (PATCH parcial)."""
    usuario_atualizado = crud_usuario.update_usuario(db, current_user.id, dados)
    setattr(usuario_atualizado, 'tem_foto', usuario_atualizado.foto_perfil is not None)
    return usuario_atualizado

@router.post("/me/foto", response_model=UsuarioRead)
async def upload_foto_perfil(arquivo: UploadFile = File(...), db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """
    Objetivo: Faz upload e armazena a foto de perfil como BYTEA no PostgreSQL.
    Lógica:
    - Chama imagem_service.processar_e_validar_imagem(arquivo).
    - Chama crud.usuario.update_foto_perfil(db, current_user.id, bytes, mime_type).
    - Retorna perfil atualizado com tem_foto=True.
    """
    foto_bytes, mime_type = imagem_service.processar_e_validar_imagem(arquivo)
    usuario_atualizado = crud_usuario.update_foto_perfil(db, current_user.id, foto_bytes, mime_type)
    setattr(usuario_atualizado, 'tem_foto', True)
    return usuario_atualizado

@router.get("/{usuario_id}/foto")
async def get_foto_perfil(usuario_id: UUID, db: Session = Depends(get_db)):
    """
    Objetivo: Serve a foto de perfil do usuário diretamente como resposta de imagem.
    Lógica:
    - Busca foto_bytes e mime_type via crud.
    - Retorna imagem_service.bytes_para_response(foto_bytes, mime_type).
    - Retorna 404 se o usuário não tiver foto.
    """
    foto_data = crud_usuario.get_foto_perfil(db, usuario_id)
    if not foto_data:
        raise HTTPException(status_code=404, detail="Foto de perfil não encontrada")
    
    foto_bytes, mime_type = foto_data
    return imagem_service.bytes_para_response(foto_bytes, mime_type)

@router.get("/", response_model=List[UsuarioRead])
async def listar_usuarios(skip: int = 0, limit: int = 20, papel: Optional[str] = None, db: Session = Depends(get_db), _admin: Usuario = Depends(get_current_admin)):
    """Objetivo: Lista todos os usuários (somente admin). Suporta filtro por papel."""
    usuarios = crud_usuario.list_usuarios(db, skip=skip, limit=limit, papel=papel)
    for u in usuarios:
        setattr(u, 'tem_foto', u.foto_perfil is not None)
    return usuarios

@router.delete("/{usuario_id}", status_code=204)
async def desativar_usuario(usuario_id: UUID, db: Session = Depends(get_db), _admin: Usuario = Depends(get_current_admin)):
    """Objetivo: Desativa (soft delete) um usuário. Somente admin."""
    crud_usuario.delete_usuario(db, usuario_id)
