from datetime import date, datetime
from uuid import UUID
from pydantic import BaseModel, ConfigDict

class SemestreCreate(BaseModel):
    """
    Objetivo: Schema para criação de um semestre acadêmico.
    """
    ano: int
    periodo: int
    data_inicio: date
    data_fim: date
    ativo: bool = False

class SemestreRead(BaseModel):
    """
    Objetivo: Schema de resposta com dados do semestre.
    """
    id: UUID
    ano: int
    periodo: int
    data_inicio: date
    data_fim: date
    ativo: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
