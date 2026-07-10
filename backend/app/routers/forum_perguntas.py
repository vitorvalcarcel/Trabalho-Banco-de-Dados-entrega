from uuid import UUID
from typing import Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.pergunta_forum import PerguntaForumCreate, PerguntaForumRead, PerguntaForumDetalhadaRead, PaginatedResponse
from app.models.usuario import Usuario
from app.core.dependencies import get_current_user
from app.core.exceptions import NotFoundException
from app.crud import pergunta_forum as crud_pergunta

router = APIRouter(prefix="/forum", tags=["Fórum - Perguntas"])

@router.get("/disciplinas/{disciplina_id}/perguntas", response_model=PaginatedResponse[PerguntaForumRead])
async def listar_perguntas(
    disciplina_id: UUID,
    semestre_id: Optional[UUID] = None,
    tag_id: Optional[UUID] = None,
    apenas_nao_resolvidas: bool = False,
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: Usuario = Depends(get_current_user)
):
    """Objetivo: Lista perguntas do fórum de uma disciplina com filtros e paginação."""
    perguntas, total = crud_pergunta.list_perguntas(
        db, disciplina_id, semestre_id, tag_id, apenas_nao_resolvidas, skip, limit
    )
    for pergunta in perguntas:
        setattr(pergunta, "total_respostas", len(pergunta.respostas))
    return PaginatedResponse(items=perguntas, total=total, skip=skip, limit=limit)

@router.get("/perguntas/{pergunta_id}", response_model=PerguntaForumDetalhadaRead)
async def detalhe_pergunta(pergunta_id: UUID, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Objetivo: Retorna detalhes de uma pergunta com todas as suas respostas e tags."""
    pergunta = crud_pergunta.get_pergunta_by_id(db, pergunta_id)
    if not pergunta:
        raise NotFoundException("Pergunta", str(pergunta_id))
    setattr(pergunta, "total_respostas", len(pergunta.respostas))
    return pergunta

@router.post("/perguntas", response_model=PerguntaForumRead, status_code=201)
async def criar_pergunta(dados: PerguntaForumCreate, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Objetivo: Cria uma nova pergunta no fórum de uma disciplina."""
    pergunta = crud_pergunta.create_pergunta(db, dados, current_user.id)
    setattr(pergunta, "total_respostas", 0)
    return pergunta

@router.patch("/perguntas/{pergunta_id}/resolver", response_model=PerguntaForumRead)
async def marcar_resolvida(pergunta_id: UUID, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Objetivo: Marca uma pergunta como resolvida."""
    pergunta = crud_pergunta.marcar_como_resolvida(db, pergunta_id, current_user.id)
    setattr(pergunta, "total_respostas", len(pergunta.respostas))
    return pergunta

@router.delete("/perguntas/{pergunta_id}", status_code=204)
async def deletar_pergunta(pergunta_id: UUID, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Objetivo: Deleta uma pergunta (somente autor ou admin)."""
    crud_pergunta.deletar_pergunta(db, pergunta_id, current_user.id, is_admin=(current_user.papel == "ADMIN"))
