from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict
from app.schemas.usuario import UsuarioRead
from app.schemas.disciplina import DisciplinaRead
from app.schemas.semestre import SemestreRead

class OfertaMonitoriaCreate(BaseModel):
    """
    Objetivo: Schema para criação de uma oferta de monitoria.
    """
    monitor_id: UUID
    disciplina_id: UUID
    semestre_id: UUID
    professor_id: UUID
    sala_atendimento: Optional[str] = None
    link_online: Optional[str] = None
    modalidade: str

class OfertaMonitoriaRead(BaseModel):
    """
    Objetivo: Schema de resposta de uma oferta de monitoria.
    """
    id: UUID
    monitor_id: UUID
    disciplina_id: UUID
    semestre_id: UUID
    professor_id: UUID
    sala_atendimento: Optional[str]
    link_online: Optional[str]
    modalidade: str
    ativa: bool
    created_at: datetime

    # Objetos aninhados opcionais ou para carregamento detalhado
    monitor: Optional[UsuarioRead] = None
    professor: Optional[UsuarioRead] = None
    disciplina: Optional[DisciplinaRead] = None
    semestre: Optional[SemestreRead] = None

    model_config = ConfigDict(from_attributes=True)
