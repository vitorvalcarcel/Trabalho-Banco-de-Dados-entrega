from uuid import UUID
from typing import List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.agendamento import AgendamentoCreate, AgendamentoRead, AgendamentoResponder
from app.models.usuario import Usuario
from app.core.dependencies import get_current_user, get_current_active_monitor
from app.crud import agendamento as crud_agendamento
from app.services import agendamento_service

router = APIRouter(prefix="/agendamentos", tags=["Agendamentos"])

@router.get("/meus", response_model=List[AgendamentoRead])
async def meus_agendamentos(status: Optional[str] = None, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Objetivo: Lista os agendamentos do aluno logado, com filtro opcional por status."""
    return crud_agendamento.list_agendamentos_do_aluno(db, current_user.id, status)

@router.get("/recebidos", response_model=List[AgendamentoRead])
async def agendamentos_recebidos(status: Optional[str] = None, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_active_monitor)):
    """Objetivo: Lista as solicitações de agendamento recebidas pelo monitor logado."""
    return crud_agendamento.list_agendamentos_do_monitor(db, current_user.id, status)

@router.post("/", response_model=AgendamentoRead, status_code=201)
async def solicitar_agendamento(dados: AgendamentoCreate, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """
    Objetivo: Aluno solicita um agendamento em um slot disponível.
    Lógica: Chama crud.agendamento.create_agendamento(). O Trigger do banco valida conflitos.
    """
    return crud_agendamento.create_agendamento(db, dados, current_user.id)

@router.post("/{agendamento_id}/responder", response_model=AgendamentoRead)
async def responder_agendamento(agendamento_id: UUID, dados: AgendamentoResponder, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_active_monitor)):
    """
    Objetivo: Monitor confirma ou recusa uma solicitação de agendamento.
    Lógica:
    - Se dados.acao == 'CONFIRMAR', chama agendamento_service.confirmar_agendamento_via_procedure().
    - Se dados.acao == 'RECUSAR', chama agendamento_service.recusar_agendamento_via_procedure().
    - A Stored Procedure valida se current_user é de fato o monitor responsável pelo slot.
    """
    if dados.acao == "CONFIRMAR":
        return agendamento_service.confirmar_agendamento_via_procedure(db, agendamento_id, current_user.id, dados.mensagem)
    return agendamento_service.recusar_agendamento_via_procedure(db, agendamento_id, current_user.id, dados.mensagem)

@router.delete("/{agendamento_id}", status_code=204)
async def cancelar_agendamento(agendamento_id: UUID, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Objetivo: Aluno cancela sua própria solicitação PENDENTE."""
    crud_agendamento.cancelar_agendamento(db, agendamento_id, current_user.id)
