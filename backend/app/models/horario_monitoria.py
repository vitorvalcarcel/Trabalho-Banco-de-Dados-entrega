import uuid
from app.db.base import Base
from sqlalchemy.sql import func
from sqlalchemy import Column, String, Time, DateTime, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

class HorarioMonitoria(Base):
    """
    Objetivo: Mapeamento ORM da tabela `horario_monitoria`.
    Colunas: id (UUID PK), oferta_monitoria_id (FK), dia_semana (Enum),
             horario_inicio (Time), horario_fim (Time), local_atendimento, observacoes, created_at.
    Relacionamentos:
    - oferta_monitoria: relationship('OfertaMonitoria', back_populates='horarios')
    """
    __tablename__ = 'horario_monitoria'

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    oferta_monitoria_id = Column(UUID(as_uuid=True), ForeignKey('oferta_monitoria.id'), nullable=False)
    dia_semana = Column(Enum('SEGUNDA', 'TERCA', 'QUARTA', 'QUINTA', 'SEXTA', 'SABADO', name='dia_semana_enum'), nullable=False)
    horario_inicio = Column(Time, nullable=False)
    horario_fim = Column(Time, nullable=False)
    local_atendimento = Column(String, nullable=True)
    observacoes = Column(String, nullable=True)
    created_at = Column(DateTime, default=func.now())

    oferta_monitoria = relationship('OfertaMonitoria', back_populates='horarios')
