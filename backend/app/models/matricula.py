import uuid
from app.db.base import Base
from sqlalchemy.sql import func
from sqlalchemy import Column, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

class Matricula(Base):
    """
    Objetivo: Mapeamento ORM da tabela `matricula`.
    Colunas: id (UUID PK), aluno_id (FK), oferta_monitoria_id (FK), created_at.
    Constraints: UniqueConstraint('aluno_id', 'oferta_monitoria_id', name='uq_matricula_aluno_oferta').
    Relacionamentos:
    - aluno: relationship('Usuario', back_populates='matriculas')
    - oferta_monitoria: relationship('OfertaMonitoria')
    """
    __tablename__ = 'matricula'

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    aluno_id = Column(UUID(as_uuid=True), ForeignKey('usuario.id'), nullable=False)
    oferta_monitoria_id = Column(UUID(as_uuid=True), ForeignKey('oferta_monitoria.id'), nullable=False)
    created_at = Column(DateTime, default=func.now())

    __table_args__ = (
        UniqueConstraint('aluno_id', 'oferta_monitoria_id', name='uq_matricula_aluno_oferta'),
    )

    aluno = relationship('Usuario', back_populates='matriculas')
    oferta_monitoria = relationship('OfertaMonitoria')
