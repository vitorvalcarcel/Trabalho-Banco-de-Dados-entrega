from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.models.usuario import Usuario
from app.models.oferta_monitoria import OfertaMonitoria
from app.db.session import get_db
from app.core.security import decode_token
from app.core.exceptions import CredentialsException, PermissionDeniedException
from uuid import UUID

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login")

async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: Session = Depends(get_db)
) -> Usuario:
    """
    Objetivo: Dependência que extrai e valida o usuário autenticado a partir do Bearer token.
    Parâmetros:
    - token: str — JWT token extraído do header Authorization: Bearer.
    - db: Session — Sessão do banco injetada.
    Retorno: Modelo Usuario correspondente ao token.
    Lógica:
    - Decodifica o token via decode_token().
    - Extrai user_id do campo 'sub'.
    - Busca o usuário no banco pelo ID.
    - Lança HTTPException(401) se token inválido ou usuário não encontrado.
    - Lança HTTPException(403) se usuário estiver inativo.
    """
    try:
        payload = decode_token(token)
        user_id_str: str = payload.get("sub")
        if user_id_str is None:
            raise CredentialsException()
        token_type = payload.get("type")
        if token_type != "access":
            raise CredentialsException()
        user_id = UUID(user_id_str)
    except Exception:
        raise CredentialsException()

    user = db.query(Usuario).filter(Usuario.id == user_id).first()
    if user is None:
        raise CredentialsException()
    if not user.ativo:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Conta desativada")
    return user

async def get_current_active_professor(
    current_user: Usuario = Depends(get_current_user)
) -> Usuario:
    """
    Objetivo: Garante que apenas professores ou admins acessem certas rotas.
    Parâmetros:
    - current_user: Usuario — Usuário autenticado obtido via get_current_user.
    Retorno: Usuario — O usuário autenticado se for PROFESSOR ou ADMIN.
    Lógica: Verifica current_user.papel in ['PROFESSOR', 'ADMIN']. Lança HTTPException(403) se não.
    """
    if current_user.papel not in ["PROFESSOR", "ADMIN"]:
        raise PermissionDeniedException("Apenas professores ou administradores podem realizar esta ação")
    return current_user

async def get_current_active_monitor(
    current_user: Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
) -> Usuario:
    """
    Objetivo: Garante que o usuário logado é um monitor ativo em alguma oferta.
    Parâmetros:
    - current_user: Usuario — Usuário autenticado.
    - db: Session — Sessão do banco.
    Retorno: Usuario — O usuário autenticado se for monitor ativo.
    Lógica:
    - Verifica se existe ao menos uma oferta_monitoria activa para current_user.id.
    - Lança HTTPException(403) se não for monitor em nenhuma oferta ativa.
    """
    if current_user.papel == "ADMIN":
        return current_user

    oferta = db.query(OfertaMonitoria).filter(OfertaMonitoria.monitor_id == current_user.id).first()
    if not oferta:
        raise PermissionDeniedException("Usuário não é monitor de nenhuma disciplina no momento")
    return current_user

async def get_current_admin(
    current_user: Usuario = Depends(get_current_user)
) -> Usuario:
    """
    Objetivo: Restringe acesso somente a administradores do sistema.
    Parâmetros:
    - current_user: Usuario — Usuário autenticado.
    Retorno: Usuario — O usuário se papel == 'ADMIN'.
    Lógica: Verifica current_user.papel == 'ADMIN'. Lança HTTPException(403) se não.
    """
    if current_user.papel != "ADMIN":
        raise PermissionDeniedException("Acesso restrito a administradores")
    return current_user
