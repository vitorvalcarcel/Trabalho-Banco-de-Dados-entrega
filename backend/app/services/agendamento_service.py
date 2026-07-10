from uuid import UUID
from typing import Optional
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.models.agendamento import Agendamento
from app.crud.agendamento import get_agendamento_by_id
from app.core.exceptions import NotFoundException

def confirmar_agendamento_via_procedure(
    db: Session,
    agendamento_id: UUID,
    monitor_id: UUID,
    mensagem: Optional[str]
) -> Agendamento:
    """
    Objetivo: Chama a Stored Procedure sp_confirmar_agendamento no PostgreSQL.
    Parâmetros: db, agendamento_id, monitor_id, mensagem (opcional).
    Retorno: Modelo Agendamento atualizado após a procedure.
    Lógica:
    - Executa db.execute(text('CALL sp_confirmar_agendamento(:ag_id, :mon_id, :msg)'),
        {'ag_id': agendamento_id, 'mon_id': monitor_id, 'msg': mensagem}).
    - Faz db.commit().
    - Busca e retorna o agendamento atualizado.
    - Em caso de exceção do PostgreSQL (SQLSTATE P0001, P0002, P0003), o handler global mapeia para HTTP.
    """
    try:
        db.execute(
            text("CALL sp_confirmar_agendamento(:ag_id, :mon_id, :msg)"),
            {"ag_id": agendamento_id, "mon_id": monitor_id, "msg": mensagem}
        )
        db.commit()
    except Exception:
        db.rollback()
        raise

    agendamento = get_agendamento_by_id(db, agendamento_id)
    if not agendamento:
        raise NotFoundException("Agendamento", str(agendamento_id))
    return agendamento

def recusar_agendamento_via_procedure(
    db: Session,
    agendamento_id: UUID,
    monitor_id: UUID,
    mensagem: Optional[str]
) -> Agendamento:
    """
    Objetivo: Chama a Stored Procedure sp_recusar_agendamento no PostgreSQL.
    Parâmetros: db, agendamento_id, monitor_id, mensagem.
    Retorno: Modelo Agendamento atualizado após a procedure.
    Lógica: Idêntica à confirmar_agendamento_via_procedure, mas chama sp_recusar_agendamento.
    """
    try:
        db.execute(
            text("CALL sp_recusar_agendamento(:ag_id, :mon_id, :msg)"),
            {"ag_id": agendamento_id, "mon_id": monitor_id, "msg": mensagem}
        )
        db.commit()
    except Exception:
        db.rollback()
        raise

    agendamento = get_agendamento_by_id(db, agendamento_id)
    if not agendamento:
        raise NotFoundException("Agendamento", str(agendamento_id))
    return agendamento
