from uuid import UUID
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.tag import TagCreate, TagRead
from app.core.dependencies import get_current_user, get_current_admin
from app.models.usuario import Usuario
from app.crud import tag as crud_tag

router = APIRouter(prefix="/forum/tags", tags=["Fórum - Tags"])

@router.get("/", response_model=List[TagRead])
async def listar_tags(db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Lista todas as tags cadastradas no fórum."""
    return crud_tag.list_tags(db)

@router.post("/", response_model=TagRead, status_code=201)
async def criar_tag(dados: TagCreate, db: Session = Depends(get_db), _admin: Usuario = Depends(get_current_admin)):
    """Cria uma nova tag (somente admin)."""
    return crud_tag.create_tag(db, dados)

@router.delete("/{tag_id}", status_code=204)
async def deletar_tag(tag_id: UUID, db: Session = Depends(get_db), _admin: Usuario = Depends(get_current_admin)):
    """Remove uma tag do fórum (somente admin)."""
    crud_tag.deletar_tag(db, tag_id)
