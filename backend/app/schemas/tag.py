from uuid import UUID
from pydantic import BaseModel, Field, ConfigDict

class TagCreate(BaseModel):
    """
    Objetivo: Schema para criação de uma tag.
    Campos: nome (str max 50 chars), cor (str — hex color, default '#6c757d').
    """
    nome: str = Field(..., max_length=50)
    cor: str = "#6c757d"

class TagRead(BaseModel):
    """
    Objetivo: Schema de resposta da API para uma tag.
    Campos: id (UUID), nome, cor.
    Configuração: model_config = ConfigDict(from_attributes=True).
    """
    id: UUID
    nome: str
    cor: str

    model_config = ConfigDict(from_attributes=True)
