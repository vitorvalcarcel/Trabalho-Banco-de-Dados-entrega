import uuid
from app.db.base import Base
from sqlalchemy import Column, String, Boolean, LargeBinary, Date, DateTime, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

class Usuario(Base):
    """
    Objetivo: Mapeamento ORM da tabela `usuario`.
    Colunas: id (UUID PK), nome, email, senha_hash, matricula_unb, papel (Enum),
             foto_perfil (LargeBinary/BYTEA), foto_mime_type, data_nascimento,
             telefone, ativo, created_at, updated_at.
    Relacionamentos:
    - ofertas_monitoria: relationship('OfertaMonitoria', back_populates='monitor', foreign_keys)
    - matriculas: relationship('Matricula', back_populates='aluno')
    - perguntas_forum: relationship('PerguntaForum', back_populates='autor')
    - respostas_forum: relationship('RespostaForum', back_populates='autor')
    - agendamentos: relationship('Agendamento', back_populates='aluno')
    """
    __tablename__ = 'usuario'

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    nome = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False)
    senha_hash = Column(String, nullable=False)
    matricula_unb = Column(String, unique=True, nullable=True)
    papel = Column(Enum('ADMIN', 'PROFESSOR', 'MONITOR', 'ALUNO', name='papel_usuario_enum'), nullable=False)
    foto_perfil = Column(LargeBinary, nullable=True)
    foto_mime_type = Column(String, nullable=True)
    data_nascimento = Column(Date, nullable=True)
    telefone = Column(String, nullable=True)
    ativo = Column(Boolean, default=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())

    # Relacionamentos descritos no docstring
    ofertas_monitoria = relationship('OfertaMonitoria', foreign_keys='[OfertaMonitoria.monitor_id]', back_populates='monitor')
    matriculas = relationship('Matricula', back_populates='aluno')
    perguntas_forum = relationship('PerguntaForum', foreign_keys='[PerguntaForum.autor_id]', back_populates='autor')
    respostas_forum = relationship('RespostaForum', back_populates='autor')
    agendamentos = relationship('Agendamento', back_populates='aluno')
