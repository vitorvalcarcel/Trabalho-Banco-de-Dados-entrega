from datetime import datetime, timezone
from uuid import UUID
from typing import List, Optional
from sqlalchemy.orm import Session, joinedload
from app.models.slot_agendamento import SlotAgendamento
from app.models.oferta_monitoria import OfertaMonitoria
from app.schemas.slot_agendamento import SlotAgendamentoCreate
from app.core.exceptions import ConflictException, NotFoundException, PermissionDeniedException
from app.models.usuario import Usuario
from app.models.disciplina import Disciplina

def get_slot_by_id(db: Session, slot_id: UUID) -> Optional[SlotAgendamento]:
    """Busca um slot por ID."""
    return db.query(SlotAgendamento).filter(SlotAgendamento.id == slot_id).first()

def create_slot(db: Session, dados: SlotAgendamentoCreate, monitor_id: UUID) -> SlotAgendamento:
    """
    Cria slot após validar que o monitor é dono da oferta.
    Valida que o próprio monitor não tem outro slot no mesmo horário.
    """
    oferta = db.query(OfertaMonitoria).filter(OfertaMonitoria.id == dados.oferta_monitoria_id).first()
    if not oferta:
        raise NotFoundException("Oferta de Monitoria", str(dados.oferta_monitoria_id))
    if oferta.monitor_id != monitor_id:
        raise PermissionDeniedException("Somente o monitor responsável pela oferta pode criar slots")

    conflito = (
        db.query(SlotAgendamento)
        .join(OfertaMonitoria, SlotAgendamento.oferta_monitoria_id == OfertaMonitoria.id)
        .filter(
            OfertaMonitoria.monitor_id == monitor_id,
            SlotAgendamento.data_hora_inicio < dados.data_hora_fim,
            SlotAgendamento.data_hora_fim > dados.data_hora_inicio,
        )
        .first()
    )
    if conflito:
        raise ConflictException("Já existe um slot seu neste intervalo de horário")

    novo_slot = SlotAgendamento(
        oferta_monitoria_id=dados.oferta_monitoria_id,
        data_hora_inicio=dados.data_hora_inicio,
        data_hora_fim=dados.data_hora_fim,
        local_atendimento=dados.local_atendimento,
    )
    db.add(novo_slot)
    db.commit()
    db.refresh(novo_slot)
    return novo_slot

def list_slots_da_oferta(db: Session, oferta_id: UUID, apenas_disponiveis: bool = True) -> List[SlotAgendamento]:
    """
    Lista slots de uma oferta de monitoria.
    Filtra data_hora_inicio >= NOW() (somente futuros) e, por padrão, disponivel=True.
    """
    query = (
        db.query(SlotAgendamento)
        .options(
            joinedload(SlotAgendamento.oferta_monitoria)
            .joinedload(OfertaMonitoria.monitor),
            joinedload(SlotAgendamento.oferta_monitoria)
            .joinedload(OfertaMonitoria.disciplina)
        )
        .filter(
            SlotAgendamento.oferta_monitoria_id == oferta_id,
            SlotAgendamento.data_hora_inicio >= datetime.now(timezone.utc),
        )
    )
    if apenas_disponiveis:
        query = query.filter(SlotAgendamento.disponivel.is_(True))
    return query.order_by(SlotAgendamento.data_hora_inicio.asc()).all()

def list_todos_slots_disponiveis(db: Session, apenas_disponiveis: bool = True) -> List[SlotAgendamento]:
    """
    Lista todos os slots de agendamento de todas as ofertas.
    Filtra data_hora_inicio >= NOW() (somente futuros) e, por padrão, disponivel=True.
    """
    query = (
        db.query(SlotAgendamento)
        .options(
            joinedload(SlotAgendamento.oferta_monitoria)
            .joinedload(OfertaMonitoria.monitor),
            joinedload(SlotAgendamento.oferta_monitoria)
            .joinedload(OfertaMonitoria.disciplina)
        )
        .filter(
            SlotAgendamento.data_hora_inicio >= datetime.now(timezone.utc),
        )
    )
    if apenas_disponiveis:
        query = query.filter(SlotAgendamento.disponivel.is_(True))
    return query.order_by(SlotAgendamento.data_hora_inicio.asc()).all()

def delete_slot(db: Session, slot_id: UUID, monitor_id: UUID) -> None:
    """
    Deleta slot somente se disponivel=True (não pode deletar slot com agendamento).
    Valida que o monitor é dono do slot.
    """
    slot = get_slot_by_id(db, slot_id)
    if not slot:
        raise NotFoundException("Slot", str(slot_id))

    oferta = db.query(OfertaMonitoria).filter(OfertaMonitoria.id == slot.oferta_monitoria_id).first()
    if not oferta or oferta.monitor_id != monitor_id:
        raise PermissionDeniedException("Somente o monitor responsável pelo slot pode removê-lo")
    if not slot.disponivel:
        raise ConflictException("Não é possível remover um slot que já possui agendamento")

    db.delete(slot)
    db.commit()
