from datetime import time, datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict, field_validator

class HorarioMonitoriaCreate(BaseModel):
    """
    Objetivo: Schema para criação de um horário fixo de monitoria.
    Campos: dia_semana (DiaSemana enum), horario_inicio (time), horario_fim (time),
            local_atendimento (str | None), observacoes (str | None).
    Validadores:
    - @validator('horario_fim'): garante que horario_fim > horario_inicio.
    """
    dia_semana: str
    horario_inicio: time
    horario_fim: time
    local_atendimento: Optional[str] = None
    observacoes: Optional[str] = None

    @field_validator('horario_fim')
    @classmethod
    def validar_horarios(cls, v: time, info) -> time:
        inicio = info.data.get('horario_inicio')
        if inicio and v <= inicio:
            raise ValueError('horario_fim deve ser posterior a horario_inicio')
        return v

class HorarioMonitoriaRead(BaseModel):
    """
    Objetivo: Schema de resposta de um horário fixo.
    Campos: id (UUID), oferta_monitoria_id, dia_semana, horario_inicio, horario_fim,
            local_atendimento, observacoes, created_at.
    """
    id: UUID
    oferta_monitoria_id: UUID
    dia_semana: str
    horario_inicio: time
    horario_fim: time
    local_atendimento: Optional[str]
    observacoes: Optional[str]
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
