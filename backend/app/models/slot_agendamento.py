import uuid
from app.db.base import Base
from sqlalchemy.sql import func
from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

class SlotAgendamento(Base):
    """
    Objetivo: Mapeamento ORM da tabela `slot_agendamento`.
    Colunas: id (UUID PK), oferta_monitoria_id (FK), data_hora_inicio (DateTime),
             data_hora_fim (DateTime), disponivel (Boolean), local_atendimento, created_at.
    Relacionamentos:
    - oferta_monitoria: relationship('OfertaMonitoria', back_populates='slots')
    - agendamento: relationship('Agendamento', back_populates='slot', uselist=False)
    """
    __tablename__ = 'slot_agendamento'

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    oferta_monitoria_id = Column(UUID(as_uuid=True), ForeignKey('oferta_monitoria.id'), nullable=False)
    data_hora_inicio = Column(DateTime, nullable=False)
    data_hora_fim = Column(DateTime, nullable=False)
    disponivel = Column(Boolean, default=True)
    local_atendimento = Column(String, nullable=True)
    created_at = Column(DateTime, default=func.now())

    oferta_monitoria = relationship('OfertaMonitoria', back_populates='slots')
    agendamento = relationship('Agendamento', back_populates='slot', uselist=False)
