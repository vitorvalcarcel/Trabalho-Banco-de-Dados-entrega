import uuid
from app.db.base import Base
from sqlalchemy.sql import func
from sqlalchemy import Column, String, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

class Disciplina(Base):
    """
    Objetivo: Mapeamento ORM da tabela `disciplina`.
    Colunas: id (UUID PK), codigo, nome, descricao, departamento, created_at.
    Relacionamentos:
    - ofertas_monitoria: relationship('OfertaMonitoria', back_populates='disciplina')
    - perguntas_forum: relationship('PerguntaForum', back_populates='disciplina')
    """
    __tablename__ = 'disciplina'

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    codigo = Column(String, unique=True, nullable=False)
    nome = Column(String, nullable=False)
    descricao = Column(String, nullable=True)
    departamento = Column(String, nullable=False)
    created_at = Column(DateTime, default=func.now())

    ofertas_monitoria = relationship('OfertaMonitoria', back_populates='disciplina')
    perguntas_forum = relationship('PerguntaForum', back_populates='disciplina')
