from pydantic import BaseModel, EmailStr
from app.schemas.usuario import UsuarioRead

class LoginRequest(BaseModel):
    """
    Objetivo: Schema de requisição de login.
    Campos: email (EmailStr), senha (str).
    """
    email: EmailStr
    senha: str

class TokenResponse(BaseModel):
    """
    Objetivo: Schema de resposta do login com tokens JWT.
    Campos: access_token (str), refresh_token (str), token_type (str = 'bearer'),
            usuario (UsuarioRead).
    """
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    usuario: UsuarioRead

class RefreshRequest(BaseModel):
    """
    Objetivo: Schema para renovação do access token usando refresh token.
    Campos: refresh_token (str).
    """
    refresh_token: str
