from datetime import datetime, timezone
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict, field_validator
from app.schemas.oferta_monitoria import OfertaMonitoriaRead

class SlotAgendamentoCreate(BaseModel):
    """
    Objetivo: Schema para criação de um slot de agendamento.
    Campos: oferta_monitoria_id (UUID), data_hora_inicio (datetime), data_hora_fim (datetime),
            local_atendimento (str | None).
    Validadores:
    - @validator('data_hora_inicio'): garante que é uma data futura.
    - @validator('data_hora_fim'): garante que data_hora_fim > data_hora_inicio.
    """
    oferta_monitoria_id: UUID
    data_hora_inicio: datetime
    data_hora_fim: datetime
    local_atendimento: Optional[str] = None

    @field_validator('data_hora_inicio')
    @classmethod
    def validar_data_futura(cls, v: datetime) -> datetime:
        agora = datetime.now(v.tzinfo) if v.tzinfo else datetime.now()
        if v <= agora:
            raise ValueError('data_hora_inicio deve ser uma data futura')
        return v

    @field_validator('data_hora_fim')
    @classmethod
    def validar_fim_apos_inicio(cls, v: datetime, info) -> datetime:
        inicio = info.data.get('data_hora_inicio')
        if inicio and v <= inicio:
            raise ValueError('data_hora_fim deve ser posterior a data_hora_inicio')
        return v

class SlotAgendamentoRead(BaseModel):
    """
    Objetivo: Schema de resposta de um slot.
    Campos: id (UUID), oferta_monitoria_id, data_hora_inicio, data_hora_fim,
            disponivel, local_atendimento, created_at.
    """
    id: UUID
    oferta_monitoria_id: UUID
    data_hora_inicio: datetime
    data_hora_fim: datetime
    disponivel: bool
    local_atendimento: Optional[str]
    created_at: datetime
    oferta_monitoria: Optional[OfertaMonitoriaRead] = None

    model_config = ConfigDict(from_attributes=True)
