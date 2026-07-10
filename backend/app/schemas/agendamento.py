from datetime import datetime
from typing import Optional, Literal
from uuid import UUID
from pydantic import BaseModel, Field, ConfigDict
from app.schemas.usuario import UsuarioRead
from app.schemas.slot_agendamento import SlotAgendamentoRead

class AgendamentoCreate(BaseModel):
    """
    Objetivo: Schema para criação de solicitação de agendamento pelo aluno.
    Campos: slot_id (UUID), assunto (str min 10 chars).
    """
    slot_id: UUID
    assunto: str = Field(..., min_length=10)

class AgendamentoRead(BaseModel):
    """
    Objetivo: Schema de resposta completa de um agendamento com dados relacionados.
    Campos: id, slot_id, aluno_id, status, assunto, mensagem_monitor,
            solicitado_em, respondido_em, slot (SlotAgendamentoRead), aluno (UsuarioRead).
    """
    id: UUID
    slot_id: UUID
    aluno_id: UUID
    status: str
    assunto: str
    mensagem_monitor: Optional[str]
    solicitado_em: datetime
    respondido_em: Optional[datetime]
    slot: Optional[SlotAgendamentoRead] = None
    aluno: Optional[UsuarioRead] = None

    model_config = ConfigDict(from_attributes=True)

class AgendamentoResponder(BaseModel):
    """
    Objetivo: Schema para monitor confirmar ou recusar um agendamento.
    Campos: acao (Literal['CONFIRMAR', 'RECUSAR']), mensagem (str opcional).
    """
    acao: Literal['CONFIRMAR', 'RECUSAR']
    mensagem: Optional[str] = None
