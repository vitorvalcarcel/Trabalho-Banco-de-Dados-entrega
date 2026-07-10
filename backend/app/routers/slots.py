from uuid import UUID
from typing import List, Optional
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.slot_agendamento import SlotAgendamentoCreate, SlotAgendamentoRead
from app.core.dependencies import get_current_user
from app.models.usuario import Usuario
from app.crud import slot_agendamento as crud_slot

router = APIRouter(prefix="/slots", tags=["Slots de Agendamento"])

@router.get("/", response_model=List[SlotAgendamentoRead])
async def listar_slots(oferta_id: Optional[UUID] = None, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Lista slots de agendamento."""
    if oferta_id:
        return crud_slot.list_slots_da_oferta(db, oferta_id)
    return crud_slot.list_todos_slots_disponiveis(db)

@router.post("/", response_model=SlotAgendamentoRead, status_code=201)
async def criar_slot(dados: SlotAgendamentoCreate, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Cria um novo slot de agendamento (somente o monitor da oferta)."""
    return crud_slot.create_slot(db, dados, current_user.id)

@router.delete("/{slot_id}", status_code=204)
async def deletar_slot(slot_id: UUID, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Deleta um slot de agendamento (somente o monitor dono do slot)."""
    crud_slot.delete_slot(db, slot_id, current_user.id)
