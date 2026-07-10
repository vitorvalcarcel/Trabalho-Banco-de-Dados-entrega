from uuid import UUID
from typing import List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.db.session import get_db
from app.schemas.oferta_monitoria import OfertaMonitoriaCreate, OfertaMonitoriaRead
from app.core.dependencies import get_current_user, get_current_admin
from app.models.usuario import Usuario
from app.crud import oferta_monitoria as crud_oferta

router = APIRouter(prefix="/ofertas-monitoria", tags=["Ofertas de Monitoria"])

@router.get("/", response_model=List[OfertaMonitoriaRead])
async def listar_ofertas(skip: int = 0, limit: int = 20, db: Session = Depends(get_db), current_user: Usuario = Depends(get_current_user)):
    """Lista as ofertas de monitoria cadastradas."""
    return crud_oferta.list_ofertas(db, skip=skip, limit=limit)

@router.post("/", response_model=OfertaMonitoriaRead, status_code=201)
async def criar_oferta(dados: OfertaMonitoriaCreate, db: Session = Depends(get_db), _admin: Usuario = Depends(get_current_admin)):
    """Cria uma nova oferta de monitoria (somente admin)."""
    return crud_oferta.create_oferta(db, dados)
