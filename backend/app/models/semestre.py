import uuid
from app.db.base import Base
from sqlalchemy.sql import func
from sqlalchemy import Column, Integer, Date, Boolean, DateTime
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

class Semestre(Base):
    """
    Objetivo: Mapeamento ORM da tabela `semestre`.
    Colunas: id (UUID PK), ano, periodo, data_inicio, data_fim, ativo, created_at.
    Relacionamentos:
    - ofertas_monitoria: relationship('OfertaMonitoria', back_populates='semestre')
    - perguntas_forum: relationship('PerguntaForum', back_populates='semestre')
    """
    __tablename__ = 'semestre'

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    ano = Column(Integer, nullable=False)
    periodo = Column(Integer, nullable=False) # 1 ou 2 ou 3 (verão)
    data_inicio = Column(Date, nullable=False)
    data_fim = Column(Date, nullable=False)
    ativo = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())

    ofertas_monitoria = relationship('OfertaMonitoria', back_populates='semestre')
    # O relacionamento com pergunta_forum também existe no planejamento
    # perguntas_forum: relationship('PerguntaForum', back_populates='semestre')
