from uuid import UUID
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.matricula import Matricula
from app.schemas.matricula import MatriculaCreate
from app.core.exceptions import ConflictException, NotFoundException

def get_matricula_by_id(db: Session, matricula_id: UUID) -> Optional[Matricula]:
    """Busca uma matrícula por ID."""
    return db.query(Matricula).filter(Matricula.id == matricula_id).first()

def create_matricula(db: Session, dados: MatriculaCreate) -> Matricula:
    """Matricula um aluno em uma disciplina (oferta de monitoria)."""
    existente = db.query(Matricula).filter(
        Matricula.aluno_id == dados.aluno_id,
        Matricula.oferta_monitoria_id == dados.oferta_monitoria_id
    ).first()
    if existente:
        raise ConflictException("Aluno já está matriculado nesta oferta de monitoria.")

    nova_matricula = Matricula(
        aluno_id=dados.aluno_id,
        oferta_monitoria_id=dados.oferta_monitoria_id
    )
    db.add(nova_matricula)
    db.commit()
    db.refresh(nova_matricula)
    return nova_matricula

def list_matriculas_do_aluno(db: Session, aluno_id: UUID) -> List[Matricula]:
    """Lista as matrículas ativas de um aluno."""
    return db.query(Matricula).filter(Matricula.aluno_id == aluno_id).all()

def delete_matricula(db: Session, matricula_id: UUID, aluno_id: UUID) -> None:
    """Cancela a matrícula de um aluno em uma oferta de monitoria."""
    matricula = get_matricula_by_id(db, matricula_id)
    if not matricula:
        raise NotFoundException("Matrícula", str(matricula_id))
    if matricula.aluno_id != aluno_id:
        raise NotFoundException("Matrícula", str(matricula_id))

    db.delete(matricula)
    db.commit()
