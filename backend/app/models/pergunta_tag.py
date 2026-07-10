import uuid
from sqlalchemy import Table, Column, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from app.db.base import Base

pergunta_tag = Table(
    'pergunta_tag',
    Base.metadata,
    Column('pergunta_id', UUID(as_uuid=True), ForeignKey('pergunta_forum.id', ondelete='CASCADE'), primary_key=True, default=uuid.uuid4),
    Column('tag_id', UUID(as_uuid=True), ForeignKey('tag.id', ondelete='CASCADE'), primary_key=True, default=uuid.uuid4),
)
"""
Objetivo: Tabela associativa N:N entre PerguntaForum e Tag.
Implementada como Table do SQLAlchemy Core (não como modelo ORM com classe),
pois não possui colunas adicionais além das FKs da chave composta.
Usada no parâmetro secondary= dos relationships de PerguntaForum e Tag.
"""
