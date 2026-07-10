import uuid
from app.db.base import Base
from sqlalchemy.sql import func
from sqlalchemy import Column, String, Boolean, Integer, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

class PerguntaForum(Base):
    """
    Objetivo: Mapeamento ORM da tabela `pergunta_forum`.
    Colunas: id (UUID PK), disciplina_id (FK), autor_id (FK), semestre_id (FK nullable),
             titulo, conteudo, resolvida, views, created_at, updated_at.
    Relacionamentos:
    - disciplina: relationship('Disciplina', back_populates='perguntas_forum')
    - autor: relationship('Usuario', back_populates='perguntas_forum')
    - semestre: relationship('Semestre')
    - respostas: relationship('RespostaForum', back_populates='pergunta', cascade='all, delete-orphan')
    - tags: relationship('Tag', secondary='pergunta_tag', back_populates='perguntas')
    """
    __tablename__ = 'pergunta_forum'

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    disciplina_id = Column(UUID(as_uuid=True), ForeignKey('disciplina.id'), nullable=False)
    autor_id = Column(UUID(as_uuid=True), ForeignKey('usuario.id'), nullable=False)
    semestre_id = Column(UUID(as_uuid=True), ForeignKey('semestre.id'), nullable=True)
    titulo = Column(String, nullable=False)
    conteudo = Column(String, nullable=False)
    resolvida = Column(Boolean, default=False)
    views = Column(Integer, default=0)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

    disciplina = relationship('Disciplina', back_populates='perguntas_forum')
    autor = relationship('Usuario', back_populates='perguntas_forum')
    semestre = relationship('Semestre')
    respostas = relationship('RespostaForum', back_populates='pergunta', cascade='all, delete-orphan')
    tags = relationship('Tag', secondary='pergunta_tag', back_populates='perguntas')
