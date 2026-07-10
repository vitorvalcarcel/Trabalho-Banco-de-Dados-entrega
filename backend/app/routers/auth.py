from fastapi import APIRouter, Depends, Response
from app.db.session import get_db
from sqlalchemy.orm import Session
from app.schemas.auth import LoginRequest, TokenResponse, RefreshRequest
from app.models.usuario import Usuario
from app.core.dependencies import get_current_user
from app.services.auth_service import autenticar_usuario, gerar_tokens_para_usuario, renovar_access_token

router = APIRouter(prefix="/auth", tags=["Autenticação"])

@router.post("/login", response_model=TokenResponse)
async def login(dados: LoginRequest, db: Session = Depends(get_db)):
    """
    Objetivo: Endpoint de autenticação. Verifica credenciais e retorna tokens JWT.
    Parâmetros: dados (LoginRequest — email e senha), db (sessão).
    Retorno: TokenResponse com access_token, refresh_token e dados do usuário.
    """
    usuario = autenticar_usuario(db, dados.email, dados.senha)
    return gerar_tokens_para_usuario(usuario)

@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(dados: RefreshRequest):
    """
    Objetivo: Renova o access token usando um refresh token válido.
    Parâmetros: dados (RefreshRequest — refresh_token).
    Retorno: Novo TokenResponse com access_token renovado.
    """
    new_access_token = renovar_access_token(dados.refresh_token)
    return TokenResponse(
        access_token=new_access_token,
        refresh_token=dados.refresh_token,
        token_type="bearer",
        usuario=None # Opcional ou poderia recarregar o usuário
    )

@router.post("/logout", status_code=204)
async def logout(current_user: Usuario = Depends(get_current_user)):
    """
    Objetivo: Invalida a sessão do usuário (retorna 204 No Content).
    Nota: Em implementação simples com JWT stateless, o logout é gerenciado no cliente.
    A rota existe para padronização da API e futura implementação de blacklist de tokens.
    """
    return Response(status_code=204)
