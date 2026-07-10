from uuid import UUID
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.disciplina import Disciplina
from app.schemas.disciplina import DisciplinaCreate
from app.core.exceptions import ConflictException

def get_disciplina_by_id(db: Session, disciplina_id: UUID) -> Optional[Disciplina]:
    """Busca uma disciplina por ID."""
    return db.query(Disciplina).filter(Disciplina.id == disciplina_id).first()

def list_disciplinas(db: Session, skip: int = 0, limit: int = 20) -> List[Disciplina]:
    """Lista disciplinas cadastradas."""
    return db.query(Disciplina).offset(skip).limit(limit).all()

def create_disciplina(db: Session, dados: DisciplinaCreate) -> Disciplina:
    """Cria uma nova disciplina."""
    if db.query(Disciplina).filter(Disciplina.codigo == dados.codigo).first():
        raise ConflictException(f"Disciplina com código {dados.codigo} já existe.")
        
    nova_disciplina = Disciplina(
        nome=dados.nome,
        codigo=dados.codigo,
        departamento=dados.departamento
    )
    db.add(nova_disciplina)
    db.commit()
    db.refresh(nova_disciplina)
    return nova_disciplina
