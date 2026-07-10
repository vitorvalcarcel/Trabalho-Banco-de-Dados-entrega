from uuid import UUID
from typing import List, Dict, Any
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.horario_monitoria import HorarioMonitoriaCreate, HorarioMonitoriaRead
from app.core.dependencies import get_current_user
from app.core.exceptions import NotFoundException, PermissionDeniedException
from app.models.usuario import Usuario
from app.crud import horario_monitoria as crud_horario
from app.crud import oferta_monitoria as crud_oferta

router = APIRouter(prefix="/horarios", tags=["Calendário e Horários"])

@router.get("/disciplinas/{disciplina_id}", response_model=List[Dict[str, Any]])
async def listar_horarios_por_disciplina(disciplina_id: UUID, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Retorna a listagem dos horários consolidados da View vw_horarios_monitoria."""
    return crud_horario.list_horarios_por_disciplina(db, disciplina_id)

@router.post("/", response_model=HorarioMonitoriaRead, status_code=201)
async def criar_horario(dados: HorarioMonitoriaCreate, oferta_id: UUID, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Cria um horário fixo de monitoria."""
    oferta = crud_oferta.get_oferta_by_id(db, oferta_id)
    if not oferta:
        raise NotFoundException("Oferta de Monitoria", str(oferta_id))
    if oferta.monitor_id != current_user.id:
        raise PermissionDeniedException("Somente o monitor responsável pela oferta pode criar horários")

    return crud_horario.create_horario(db, dados, oferta_id)

@router.delete("/{horario_id}", status_code=204)
async def deletar_horario(horario_id: UUID, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Remove um horário fixo de monitoria."""
    crud_horario.delete_horario(db, horario_id, current_user.id)
