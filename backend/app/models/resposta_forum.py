import uuid
from app.db.base import Base
from sqlalchemy.sql import func
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

class RespostaForum(Base):
    """
    Objetivo: Mapeamento ORM da tabela `resposta_forum`.
    Colunas: id (UUID PK), pergunta_id (FK), autor_id (FK), conteudo, aceita, created_at, updated_at.
    Relacionamentos:
    - pergunta: relationship('PerguntaForum', back_populates='respostas')
    - autor: relationship('Usuario', back_populates='respostas_forum')
    """
    __tablename__ = 'resposta_forum'

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    pergunta_id = Column(UUID(as_uuid=True), ForeignKey('pergunta_forum.id', ondelete='CASCADE'), nullable=False)
    autor_id = Column(UUID(as_uuid=True), ForeignKey('usuario.id'), nullable=False)
    conteudo = Column(String, nullable=False)
    aceita = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

    pergunta = relationship('PerguntaForum', back_populates='respostas')
    autor = relationship('Usuario', back_populates='respostas_forum')
