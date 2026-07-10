import uuid
from app.db.base import Base
from sqlalchemy.sql import func
from sqlalchemy import Column, String, Boolean, DateTime, Enum, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

class OfertaMonitoria(Base):
    """
    Objetivo: Mapeamento ORM da tabela `oferta_monitoria`.
    Colunas: id (UUID PK), monitor_id (FK), disciplina_id (FK), semestre_id (FK),
             professor_id (FK), sala_atendimento, link_online, modalidade (Enum), ativa, created_at.
    Relacionamentos:
    - monitor: relationship('Usuario', foreign_keys=[monitor_id])
    - professor: relationship('Usuario', foreign_keys=[professor_id])
    - disciplina: relationship('Disciplina', back_populates='ofertas_monitoria')
    - semestre: relationship('Semestre', back_populates='ofertas_monitoria')
    - horarios: relationship('HorarioMonitoria', back_populates='oferta_monitoria')
    - slots: relationship('SlotAgendamento', back_populates='oferta_monitoria')
    """
    __tablename__ = 'oferta_monitoria'

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    monitor_id = Column(UUID(as_uuid=True), ForeignKey('usuario.id'), nullable=False)
    disciplina_id = Column(UUID(as_uuid=True), ForeignKey('disciplina.id'), nullable=False)
    semestre_id = Column(UUID(as_uuid=True), ForeignKey('semestre.id'), nullable=False)
    professor_id = Column(UUID(as_uuid=True), ForeignKey('usuario.id'), nullable=False)
    sala_atendimento = Column(String, nullable=True)
    link_online = Column(String, nullable=True)
    modalidade = Column(Enum('PRESENCIAL', 'REMOTA', 'HIBRIDA', name='modalidade_monitoria_enum'), nullable=False)
    ativa = Column(Boolean, default=True)
    created_at = Column(DateTime, default=func.now())

    monitor = relationship('Usuario', foreign_keys=[monitor_id], back_populates='ofertas_monitoria')
    professor = relationship('Usuario', foreign_keys=[professor_id])
    disciplina = relationship('Disciplina', back_populates='ofertas_monitoria')
    semestre = relationship('Semestre', back_populates='ofertas_monitoria')
    horarios = relationship('HorarioMonitoria', back_populates='oferta_monitoria')
    slots = relationship('SlotAgendamento', back_populates='oferta_monitoria')
