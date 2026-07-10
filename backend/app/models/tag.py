import uuid
from app.db.base import Base
from sqlalchemy import Column, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

class Tag(Base):
    """
    Objetivo: Mapeamento ORM da tabela `tag`.
    Colunas: id (UUID PK), nome (UNIQUE), cor.
    Relacionamentos:
    - perguntas: relationship('PerguntaForum', secondary='pergunta_tag', back_populates='tags')
    """
    __tablename__ = 'tag'

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    nome = Column(String, unique=True, nullable=False)
    cor = Column(String, default='#6c757d', nullable=False)

    perguntas = relationship('PerguntaForum', secondary='pergunta_tag', back_populates='tags')
