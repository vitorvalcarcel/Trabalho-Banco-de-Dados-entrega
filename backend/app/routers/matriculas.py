from typing import List
from uuid import UUID
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.matricula import MatriculaCreate, MatriculaRead
from app.core.dependencies import get_current_user
from app.models.usuario import Usuario
from app.crud import matricula as crud_matricula

router = APIRouter(prefix="/matriculas", tags=["Matrículas"])

@router.post("/", response_model=MatriculaRead, status_code=201)
async def matricular_aluno(dados: MatriculaCreate, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Matricula um aluno em uma oferta de monitoria de uma disciplina."""
    return crud_matricula.create_matricula(db, dados)

@router.get("/me", response_model=List[MatriculaRead])
async def minhas_matriculas(db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Lista as matrículas do aluno autenticado."""
    return crud_matricula.list_matriculas_do_aluno(db, current_user.id)
