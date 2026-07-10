from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, Field, ConfigDict
from app.schemas.usuario import UsuarioRead

class RespostaForumCreate(BaseModel):
    """
    Objetivo: Schema para criação de uma resposta no fórum.
    Campos: conteudo (str min 5 chars).
    Nota: pergunta_id vem do path parameter, não do body.
    """
    conteudo: str = Field(..., min_length=5)

class RespostaForumRead(BaseModel):
    """
    Objetivo: Schema de resposta da API para uma resposta do fórum.
    Campos: id (UUID), pergunta_id, autor (UsuarioRead), conteudo, aceita, created_at, updated_at.
    Configuração: model_config = ConfigDict(from_attributes=True).
    """
    id: UUID
    pergunta_id: UUID
    autor: UsuarioRead
    conteudo: str
    aceita: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
