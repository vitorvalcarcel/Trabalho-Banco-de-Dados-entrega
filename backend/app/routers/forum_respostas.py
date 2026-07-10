from uuid import UUID
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.resposta_forum import RespostaForumCreate, RespostaForumRead
from app.models.usuario import Usuario
from app.core.dependencies import get_current_user
from app.crud import resposta_forum as crud_resposta

router = APIRouter(prefix="/forum", tags=["Fórum - Respostas"])

@router.post("/perguntas/{pergunta_id}/respostas", response_model=RespostaForumRead, status_code=201)
async def criar_resposta(pergunta_id: UUID, dados: RespostaForumCreate, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Objetivo: Adiciona uma resposta a uma pergunta do fórum."""
    return crud_resposta.create_resposta(db, pergunta_id, dados, current_user.id)

@router.patch("/respostas/{resposta_id}/aceitar", response_model=RespostaForumRead)
async def aceitar_resposta(resposta_id: UUID, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Objetivo: Marca uma resposta como aceita/solução. Somente o autor da pergunta ou monitor/professor."""
    return crud_resposta.aceitar_resposta(db, resposta_id, current_user.id)

@router.delete("/respostas/{resposta_id}", status_code=204)
async def deletar_resposta(resposta_id: UUID, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Objetivo: Deleta uma resposta (somente autor ou admin)."""
    crud_resposta.deletar_resposta(db, resposta_id, current_user.id, is_admin=(current_user.papel == "ADMIN"))
