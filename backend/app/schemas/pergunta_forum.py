from datetime import datetime
from typing import Optional, List, Generic, TypeVar
from uuid import UUID
from pydantic import BaseModel, Field, ConfigDict
from app.schemas.usuario import UsuarioRead
from app.schemas.semestre import SemestreRead
from app.schemas.tag import TagRead
from app.schemas.resposta_forum import RespostaForumRead

T = TypeVar('T')

class PerguntaForumCreate(BaseModel):
    """
    Objetivo: Schema para criação de uma pergunta no fórum.
    Campos: disciplina_id (UUID), titulo (str min 5 chars), conteudo (str min 10 chars),
            semestre_id (UUID | None — semestre em que a pergunta é postada, detectado automaticamente),
            tag_ids (list[UUID] | None — lista de IDs de tags para associar à pergunta).
    """
    disciplina_id: UUID
    titulo: str = Field(..., min_length=5)
    conteudo: str = Field(..., min_length=10)
    semestre_id: Optional[UUID] = None
    tag_ids: Optional[List[UUID]] = None

class PerguntaForumRead(BaseModel):
    """
    Objetivo: Schema de resposta de uma pergunta do fórum em listagem.
    Campos: id (UUID), disciplina_id, autor (UsuarioRead), titulo, conteudo,
            resolvida, views, tags (list[TagRead]), created_at, total_respostas (int).
    Configuração: model_config = ConfigDict(from_attributes=True).
    """
    id: UUID
    disciplina_id: UUID
    autor: UsuarioRead
    titulo: str
    conteudo: str
    resolvida: bool
    views: int
    tags: List[TagRead]
    created_at: datetime
    total_respostas: int

    model_config = ConfigDict(from_attributes=True)

class PerguntaForumDetalhadaRead(PerguntaForumRead):
    """
    Objetivo: Schema estendido com todas as respostas carregadas.
    Campos adicionais: respostas (list[RespostaForumRead]), semestre (SemestreRead | None).
    """
    respostas: List[RespostaForumRead]
    semestre: Optional[SemestreRead] = None

class PaginatedResponse(BaseModel, Generic[T]):
    """
    Objetivo: Schema genérico para respostas paginadas.
    Campos: items (list[T]), total (int), skip (int), limit (int).
    """
    items: List[T]
    total: int
    skip: int
    limit: int
