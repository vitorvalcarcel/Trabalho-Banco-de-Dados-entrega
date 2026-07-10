from datetime import timedelta, datetime, timezone
from typing import Optional
from passlib.context import CryptContext
from jose import jwt, JWTError
from app.config import get_settings
from app.core.exceptions import CredentialsException

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
settings = get_settings()

def hash_password(password: str) -> str:
    """
    Objetivo: Gera o hash bcrypt de uma senha em texto plano.
    Parâmetros:
    - password: str — Senha em texto plano.
    Retorno: str — Hash bcrypt da senha.
    Lógica: Usa passlib CryptContext com scheme="bcrypt". Retorna pwd_context.hash(password).
    """
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Objetivo: Verifica se uma senha em texto plano corresponde ao hash armazenado.
    Parâmetros:
    - plain_password: str — Senha fornecida pelo usuário no login.
    - hashed_password: str — Hash armazenado no banco de dados.
    Retorno: bool — True se as senhas correspondem, False caso contrário.
    Lógica: Usa pwd_context.verify(plain_password, hashed_password).
    """
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """
    Objetivo: Gera um JWT access token com os dados fornecidos.
    Parâmetros:
    - data: dict — Payload do token (deve conter 'sub' com o user_id).
    - expires_delta: timedelta | None — Tempo de expiração customizado. Se None, usa o padrão das configurações.
    Retorno: str — JWT token assinado como string.
    Lógica:
    - Copia data para to_encode.
    - Calcula o tempo de expiração (NOW + expires_delta).
    - Adiciona 'exp' e 'type': 'access' ao payload.
    - Retorna jose.jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM).
    """
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "type": "access"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def create_refresh_token(data: dict) -> str:
    """
    Objetivo: Gera um JWT refresh token de longa duração para renovar access tokens.
    Parâmetros:
    - data: dict — Payload do token (deve conter 'sub' com o user_id).
    Retorno: str — JWT refresh token assinado.
    Lógica: Similar ao create_access_token mas com expiração em dias e 'type': 'refresh'.
    """
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    to_encode.update({"exp": expire, "type": "refresh"})
    return jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)

def decode_token(token: str) -> dict:
    """
    Objetivo: Decodifica e valida um JWT token.
    Parâmetros:
    - token: str — Token JWT a ser decodificado.
    Retorno: dict — Payload decodificado do token.
    Lógica:
    - Usa jose.jwt.decode() com SECRET_KEY e ALGORITHM.
    - Levanta CredentialsException se token inválido ou expirado.
    - Retorna o payload se válido.
    """
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        return payload
    except JWTError:
        raise CredentialsException()
