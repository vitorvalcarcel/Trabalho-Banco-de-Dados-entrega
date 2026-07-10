import uuid
from app.db.base import Base
from sqlalchemy.sql import func
from sqlalchemy import Column, String, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

class Agendamento(Base):
    """
    Objetivo: Mapeamento ORM da tabela `agendamento`.
    Colunas: id (UUID PK), slot_id (FK UNIQUE), aluno_id (FK), status (Enum),
             assunto, mensagem_monitor, solicitado_em, respondido_em, created_at, updated_at.
    Relacionamentos:
    - slot: relationship('SlotAgendamento', back_populates='agendamento')
    - aluno: relationship('Usuario', back_populates='agendamentos')
    """
    __tablename__ = 'agendamento'

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    slot_id = Column(UUID(as_uuid=True), ForeignKey('slot_agendamento.id'), unique=True, nullable=False)
    aluno_id = Column(UUID(as_uuid=True), ForeignKey('usuario.id'), nullable=False)
    status = Column(Enum('PENDENTE', 'CONFIRMADO', 'RECUSADO', 'CANCELADO', 'CONCLUIDO', name='status_agendamento_enum'), default='PENDENTE', nullable=False)
    assunto = Column(String, nullable=False)
    mensagem_monitor = Column(String, nullable=True)
    solicitado_em = Column(DateTime, default=func.now())
    respondido_em = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

    slot = relationship('SlotAgendamento', back_populates='agendamento')
    aluno = relationship('Usuario', back_populates='agendamentos')
