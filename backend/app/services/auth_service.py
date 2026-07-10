from fastapi import HTTPException, status
from sqlalchemy.orm import Session
from app.models.usuario import Usuario
from app.schemas.auth import TokenResponse
from app.core.security import verify_password, create_access_token, create_refresh_token, decode_token
from app.core.exceptions import CredentialsException

def autenticar_usuario(db: Session, email: str, senha: str) -> Usuario:
    """
    Objetivo: Autentica um usuário verificando email e senha.
    Parâmetros: db, email, senha (texto plano).
    Retorno: Modelo Usuario autenticado.
    Lógica:
    - Busca usuário por email.
    - Se não encontrado ou senha incorreta (verify_password), lança CredentialsException.
    - Se usuário inativo, lança HTTPException(403, 'Conta desativada').
    - Retorna o usuário.
    """
    usuario = db.query(Usuario).filter(Usuario.email == email).first()
    if not usuario:
        raise CredentialsException()
    if not verify_password(senha, usuario.senha_hash):
        raise CredentialsException()
    if not usuario.ativo:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Conta desativada")
    return usuario

def gerar_tokens_para_usuario(usuario: Usuario) -> TokenResponse:
    """
    Objetivo: Gera access_token e refresh_token para um usuário autenticado.
    Parâmetros: usuario (Modelo Usuario).
    Retorno: TokenResponse com ambos os tokens.
    Lógica:
    - Cria payload {'sub': str(usuario.id), 'email': usuario.email, 'papel': usuario.papel}.
    - Chama create_access_token(payload) e create_refresh_token(payload).
    - Retorna TokenResponse montado.
    """
    payload = {
        "sub": str(usuario.id),
        "email": usuario.email,
        "papel": usuario.papel
    }
    
    access_token = create_access_token(data=payload)
    refresh_token = create_refresh_token(data=payload)
    
    setattr(usuario, 'tem_foto', usuario.foto_perfil is not None)
    return TokenResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer",
        usuario=usuario
    )

def renovar_access_token(refresh_token: str) -> str:
    """
    Objetivo: Valida um refresh token e emite um novo access token.
    Parâmetros: refresh_token (str — JWT).
    Retorno: Novo access token (str).
    Lógica:
    - Decodifica o refresh_token via decode_token().
    - Verifica que payload['type'] == 'refresh'.
    - Gera e retorna novo access_token com o mesmo subject.
    """
    payload = decode_token(refresh_token)
    if payload.get("type") != "refresh":
        raise CredentialsException()
    
    new_payload = {
        "sub": payload.get("sub"),
        "email": payload.get("email"),
        "papel": payload.get("papel")
    }
    return create_access_token(data=new_payload)
