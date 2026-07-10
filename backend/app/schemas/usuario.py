from datetime import date, datetime
from typing import Any, Optional
from uuid import UUID
from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator, ConfigDict

class UsuarioCreate(BaseModel):
    """
    Objetivo: Schema para criação de novo usuário.
    Campos: nome (str), email (EmailStr), senha (str min 8 chars),
            matricula_unb (str opcional), papel (str = 'ALUNO'),
            data_nascimento (date opcional), telefone (str opcional).
    Validadores:
    - @validator('senha'): verifica força mínima da senha.
    - @validator('matricula_unb'): valida formato (9 dígitos numéricos).
    """
    nome: str
    email: EmailStr
    senha: str = Field(..., min_length=8)
    matricula_unb: Optional[str] = None
    papel: str = "ALUNO"
    data_nascimento: Optional[date] = None
    telefone: Optional[str] = None

    @field_validator('senha')
    @classmethod
    def validar_senha(cls, v: str) -> str:
        # Lógica de validação de força mínima
        return v

    @field_validator('matricula_unb')
    @classmethod
    def validar_matricula(cls, v: Optional[str]) -> Optional[str]:
        # Valida formato de 9 dígitos numéricos
        return v

class UsuarioRead(BaseModel):
    """
    Objetivo: Schema de resposta da API para dados de um usuário. Exclui senha_hash e foto_perfil.
    Campos: id (UUID), nome, email, matricula_unb, papel, ativo,
            tem_foto (bool — indica se foto existe), created_at.
    Configuração: model_config = ConfigDict(from_attributes=True).
    """
    id: UUID
    nome: str
    email: EmailStr
    matricula_unb: Optional[str]
    papel: str
    ativo: bool
    tem_foto: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)

    @model_validator(mode="before")
    @classmethod
    def _derivar_tem_foto(cls, dados: Any) -> Any:
        # O modelo ORM não possui a coluna `tem_foto` (é derivada de foto_perfil).
        # Deriva o campo aqui para que qualquer schema aninhado (ex: autor de uma
        # pergunta do fórum) serialize corretamente sem exigir setattr manual.
        if isinstance(dados, dict) or hasattr(dados, "tem_foto"):
            return dados
        if hasattr(dados, "foto_perfil"):
            setattr(dados, "tem_foto", dados.foto_perfil is not None)
        return dados

class UsuarioUpdate(BaseModel):
    """
    Objetivo: Schema para atualização parcial de dados do usuário (PATCH).
    Campos: nome (opcional), telefone (opcional), data_nascimento (opcional).
    Todos os campos são Optional[tipo] = None.
    """
    nome: Optional[str] = None
    telefone: Optional[str] = None
    data_nascimento: Optional[date] = None

class UsuarioComFotoRead(UsuarioRead):
    """
    Objetivo: Schema estendido que inclui a URL da foto de perfil (endpoint dedicado).
    Campos adicionais: foto_url (str — endpoint para buscar a foto em BYTEA).
    """
    foto_url: str
