from uuid import UUID
from typing import List, Dict, Any
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.models.horario_monitoria import HorarioMonitoria
from app.models.oferta_monitoria import OfertaMonitoria
from app.schemas.horario_monitoria import HorarioMonitoriaCreate
from app.core.exceptions import ConflictException, NotFoundException, PermissionDeniedException

def list_horarios_por_disciplina(db: Session, disciplina_id: UUID, semestre_ativo: bool = True) -> List[Dict[str, Any]]:
    """
    Objetivo: Retorna os horários consolidados da View vw_horarios_monitoria para uma disciplina.
    Parâmetros: db, disciplina_id, semestre_ativo (filtra somente semestre ativo por padrão).
    Retorno: Lista de dicionários com os dados da View.
    Lógica:
    - Usa db.execute(text('SELECT * FROM vw_horarios_monitoria WHERE disciplina_id = :id ...')).
    - Retorna result.mappings().all() como lista de dicts.
    """
    query = "SELECT * FROM vw_horarios_monitoria WHERE disciplina_id = :disciplina_id"
    params: Dict[str, Any] = {"disciplina_id": disciplina_id}
    if semestre_ativo:
        query += " AND semestre_ativo = TRUE"
    query += " ORDER BY dia_semana, horario_inicio"

    result = db.execute(text(query), params)
    return [dict(row) for row in result.mappings().all()]

def list_horarios_por_semestre(db: Session, semestre_id: UUID) -> List[Dict[str, Any]]:
    """
    Objetivo: Retorna todos os horários de um semestre via a View.
    Parâmetros: db, semestre_id.
    Retorno: Lista de dicionários com dados da View.
    """
    result = db.execute(
        text("SELECT * FROM vw_horarios_monitoria WHERE semestre_id = :semestre_id ORDER BY dia_semana, horario_inicio"),
        {"semestre_id": semestre_id}
    )
    return [dict(row) for row in result.mappings().all()]

def create_horario(db: Session, dados: HorarioMonitoriaCreate, oferta_id: UUID) -> HorarioMonitoria:
    """
    Objetivo: Cria um horário fixo de monitoria para uma oferta.
    Parâmetros: db, dados (dia_semana, horario_inicio, horario_fim, local), oferta_id.
    Retorno: HorarioMonitoria criado.
    Lógica: Valida que horario_inicio < horario_fim; cria instância; faz commit.
    """
    if dados.horario_inicio >= dados.horario_fim:
        raise ConflictException("horario_fim deve ser posterior a horario_inicio")

    novo_horario = HorarioMonitoria(
        oferta_monitoria_id=oferta_id,
        dia_semana=dados.dia_semana,
        horario_inicio=dados.horario_inicio,
        horario_fim=dados.horario_fim,
        local_atendimento=dados.local_atendimento,
        observacoes=dados.observacoes,
    )
    db.add(novo_horario)
    db.commit()
    db.refresh(novo_horario)
    return novo_horario

def delete_horario(db: Session, horario_id: UUID, monitor_id: UUID) -> None:
    """
    Objetivo: Remove um horário fixo de monitoria.
    Parâmetros: db, horario_id, monitor_id (para validar propriedade).
    Retorno: None.
    Lógica: Valida que o monitor é dono da oferta associada ao horário; faz db.delete(); commit.
    """
    horario = db.query(HorarioMonitoria).filter(HorarioMonitoria.id == horario_id).first()
    if not horario:
        raise NotFoundException("Horário", str(horario_id))

    oferta = db.query(OfertaMonitoria).filter(OfertaMonitoria.id == horario.oferta_monitoria_id).first()
    if not oferta or oferta.monitor_id != monitor_id:
        raise PermissionDeniedException("Somente o monitor responsável pela oferta pode remover este horário")

    db.delete(horario)
    db.commit()
