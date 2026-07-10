from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, ConfigDict

class MatriculaCreate(BaseModel):
    """
    Objetivo: Schema para registrar matrícula de aluno em uma oferta de monitoria.
    """
    aluno_id: UUID
    oferta_monitoria_id: UUID

class MatriculaRead(BaseModel):
    """
    Objetivo: Schema de resposta de matrícula.
    """
    id: UUID
    aluno_id: UUID
    oferta_monitoria_id: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
