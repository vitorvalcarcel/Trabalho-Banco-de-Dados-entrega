from uuid import UUID
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.semestre import SemestreCreate, SemestreRead
from app.core.dependencies import get_current_user, get_current_admin
from app.models.usuario import Usuario
from app.crud import semestre as crud_semestre

router = APIRouter(prefix="/semestres", tags=["Semestres"])

@router.get("/", response_model=List[SemestreRead])
async def listar_semestres(skip: int = 0, limit: int = 20, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Lista os semestres cadastrados."""
    return crud_semestre.list_semestres(db, skip=skip, limit=limit)

@router.post("/", response_model=SemestreRead, status_code=201)
async def criar_semestre(dados: SemestreCreate, db: Session = Depends(get_db), _admin: Usuario = Depends(get_current_admin)):
    """Cria um novo semestre (somente admin)."""
    return crud_semestre.create_semestre(db, dados)
