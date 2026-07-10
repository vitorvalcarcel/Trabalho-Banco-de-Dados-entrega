from uuid import UUID
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.disciplina import DisciplinaCreate, DisciplinaRead
from app.core.dependencies import get_current_user, get_current_admin
from app.models.usuario import Usuario
from app.crud import disciplina as crud_disciplina

router = APIRouter(prefix="/disciplinas", tags=["Disciplinas"])

@router.get("/", response_model=List[DisciplinaRead])
async def listar_disciplinas(skip: int = 0, limit: int = 20, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Lista as disciplinas cadastradas."""
    return crud_disciplina.list_disciplinas(db, skip=skip, limit=limit)

@router.post("/", response_model=DisciplinaRead, status_code=201)
async def criar_disciplina(dados: DisciplinaCreate, db: Session = Depends(get_db), _admin: Usuario = Depends(get_current_admin)):
    """Cria uma nova disciplina (somente admin)."""
    return crud_disciplina.create_disciplina(db, dados)
