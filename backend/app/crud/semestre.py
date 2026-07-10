from uuid import UUID
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.semestre import Semestre
from app.schemas.semestre import SemestreCreate
from app.core.exceptions import ConflictException

def get_semestre_by_id(db: Session, semestre_id: UUID) -> Optional[Semestre]:
    """Busca semestre acadêmico por ID."""
    return db.query(Semestre).filter(Semestre.id == semestre_id).first()

def list_semestres(db: Session, skip: int = 0, limit: int = 20) -> List[Semestre]:
    """Lista semestres."""
    return db.query(Semestre).order_by(Semestre.data_inicio.desc()).offset(skip).limit(limit).all()

def create_semestre(db: Session, dados: SemestreCreate) -> Semestre:
    """Cria um novo semestre."""
    if db.query(Semestre).filter(Semestre.ano_semestre == dados.ano_semestre).first():
        raise ConflictException(f"Semestre {dados.ano_semestre} já existe.")
        
    novo_semestre = Semestre(
        ano_semestre=dados.ano_semestre,
        data_inicio=dados.data_inicio,
        data_fim=dados.data_fim
    )
    db.add(novo_semestre)
    db.commit()
    db.refresh(novo_semestre)
    return novo_semestre
