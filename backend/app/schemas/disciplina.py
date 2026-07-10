from datetime import datetime
from typing import Optional
from uuid import UUID
from pydantic import BaseModel, ConfigDict

class DisciplinaCreate(BaseModel):
    """
    Objetivo: Schema para criação de uma disciplina.
    Campos: codigo (str), nome (str), descricao (str opcional), departamento (str).
    """
    codigo: str
    nome: str
    descricao: Optional[str] = None
    departamento: str

class DisciplinaRead(BaseModel):
    """
    Objetivo: Schema de resposta da API com os dados da disciplina.
    """
    id: UUID
    codigo: str
    nome: str
    descricao: Optional[str]
    departamento: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
