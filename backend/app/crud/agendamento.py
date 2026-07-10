from uuid import UUID
from typing import List, Optional
from sqlalchemy.orm import Session, joinedload
from app.models.agendamento import Agendamento
from app.models.slot_agendamento import SlotAgendamento
from app.models.oferta_monitoria import OfertaMonitoria
from app.schemas.agendamento import AgendamentoCreate
from app.core.exceptions import ConflictException, NotFoundException

def get_agendamento_by_id(db: Session, agendamento_id: UUID) -> Optional[Agendamento]:
    """
    Objetivo: Busca um agendamento pelo ID com eager loading do slot e do aluno.
    Parâmetros: db, agendamento_id.
    Retorno: Modelo Agendamento com relacionamentos carregados, ou None.
    Lógica: Query com joinedload(Agendamento.slot, Agendamento.aluno).
    """
    return (
        db.query(Agendamento)
        .options(joinedload(Agendamento.slot), joinedload(Agendamento.aluno))
        .filter(Agendamento.id == agendamento_id)
        .first()
    )

def list_agendamentos_do_aluno(db: Session, aluno_id: UUID, status: Optional[str] = None) -> List[Agendamento]:
    """
    Objetivo: Lista todos os agendamentos de um aluno específico, opcionalmente filtrados por status.
    Parâmetros: db, aluno_id, status (filtro opcional: PENDENTE, CONFIRMADO, etc.).
    Retorno: Lista de Agendamento ordenada por data do slot (mais recentes primeiro).
    """
    query = (
        db.query(Agendamento)
        .options(joinedload(Agendamento.slot), joinedload(Agendamento.aluno))
        .join(SlotAgendamento, Agendamento.slot_id == SlotAgendamento.id)
        .filter(Agendamento.aluno_id == aluno_id)
    )
    if status:
        query = query.filter(Agendamento.status == status)
    return query.order_by(SlotAgendamento.data_hora_inicio.desc()).all()

def list_agendamentos_do_monitor(db: Session, monitor_id: UUID, status: Optional[str] = None) -> List[Agendamento]:
    """
    Objetivo: Lista todas as solicitações de agendamento recebidas por um monitor.
    Parâmetros: db, monitor_id, status (filtro opcional).
    Retorno: Lista de Agendamento com JOIN em oferta_monitoria para filtrar pelo monitor.
    Lógica: JOIN Agendamento → SlotAgendamento → OfertaMonitoria WHERE monitor_id = monitor_id.
    """
    query = (
        db.query(Agendamento)
        .options(joinedload(Agendamento.slot), joinedload(Agendamento.aluno))
        .join(SlotAgendamento, Agendamento.slot_id == SlotAgendamento.id)
        .join(OfertaMonitoria, SlotAgendamento.oferta_monitoria_id == OfertaMonitoria.id)
        .filter(OfertaMonitoria.monitor_id == monitor_id)
    )
    if status:
        query = query.filter(Agendamento.status == status)
    return query.order_by(SlotAgendamento.data_hora_inicio.desc()).all()

def create_agendamento(db: Session, dados: AgendamentoCreate, aluno_id: UUID) -> Agendamento:
    """
    Objetivo: Cria uma solicitação de agendamento. O Trigger do banco fará a validação de conflito.
    Parâmetros: db, dados (AgendamentoCreate), aluno_id.
    Retorno: Modelo Agendamento criado.
    Lógica:
    - Verifica se o slot existe e está disponível (lança NotFoundException ou ConflictException).
    - Cria instância de Agendamento.
    - Faz db.add(), db.commit(). Se o banco lançar exceção (trigger), o rollback é feito e a exceção é repassada.
    """
    slot = db.query(SlotAgendamento).filter(SlotAgendamento.id == dados.slot_id).first()
    if not slot:
        raise NotFoundException("Slot de Agendamento", str(dados.slot_id))
    if not slot.disponivel:
        raise ConflictException("Este slot não está mais disponível para agendamento")

    novo_agendamento = Agendamento(
        slot_id=dados.slot_id,
        aluno_id=aluno_id,
        assunto=dados.assunto,
    )
    db.add(novo_agendamento)
    try:
        db.commit()
    except Exception:
        db.rollback()
        raise
    db.refresh(novo_agendamento)
    return novo_agendamento

def cancelar_agendamento(db: Session, agendamento_id: UUID, aluno_id: UUID) -> Agendamento:
    """
    Objetivo: Permite ao aluno cancelar sua própria solicitação de agendamento PENDENTE.
    Parâmetros: db, agendamento_id, aluno_id.
    Retorno: Agendamento atualizado com status CANCELADO.
    Lógica:
    - Busca o agendamento; valida que pertence ao aluno e está PENDENTE.
    - Atualiza status = CANCELADO e disponibiliza o slot novamente.
    """
    agendamento = get_agendamento_by_id(db, agendamento_id)
    if not agendamento:
        raise NotFoundException("Agendamento", str(agendamento_id))
    if agendamento.aluno_id != aluno_id:
        raise NotFoundException("Agendamento", str(agendamento_id))
    if agendamento.status != "PENDENTE":
        raise ConflictException("Somente agendamentos com status PENDENTE podem ser cancelados")

    agendamento.status = "CANCELADO"
    agendamento.slot.disponivel = True

    db.commit()
    db.refresh(agendamento)
    return agendamento
