from uuid import UUID
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.oferta_monitoria import OfertaMonitoria
from app.schemas.oferta_monitoria import OfertaMonitoriaCreate
from app.core.exceptions import ConflictException

def get_oferta_by_id(db: Session, oferta_id: UUID) -> Optional[OfertaMonitoria]:
    """Busca uma oferta de monitoria por ID."""
    return db.query(OfertaMonitoria).filter(OfertaMonitoria.id == oferta_id).first()

def list_ofertas(db: Session, skip: int = 0, limit: int = 20) -> List[OfertaMonitoria]:
    """Lista ofertas de monitoria."""
    return db.query(OfertaMonitoria).offset(skip).limit(limit).all()

def create_oferta(db: Session, dados: OfertaMonitoriaCreate) -> OfertaMonitoria:
    """Cria uma nova oferta de monitoria."""
    # Verificar se o monitor já está na mesma disciplina no mesmo semestre
    oferta_existente = db.query(OfertaMonitoria).filter(
        OfertaMonitoria.monitor_id == dados.monitor_id,
        OfertaMonitoria.disciplina_id == dados.disciplina_id,
        OfertaMonitoria.semestre_id == dados.semestre_id
    ).first()
    
    if oferta_existente:
        raise ConflictException("Este usuário já é monitor desta disciplina neste semestre.")
        
    nova_oferta = OfertaMonitoria(
        monitor_id=dados.monitor_id,
        disciplina_id=dados.disciplina_id,
        semestre_id=dados.semestre_id,
        professor_id=dados.professor_id,
        ativo=True
    )
    db.add(nova_oferta)
    db.commit()
    db.refresh(nova_oferta)
    return nova_oferta
