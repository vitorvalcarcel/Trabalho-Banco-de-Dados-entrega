from uuid import UUID
from typing import List, Optional, Tuple
from sqlalchemy.orm import Session
from app.models.usuario import Usuario
from app.schemas.usuario import UsuarioCreate, UsuarioUpdate
from app.core.security import hash_password
from app.core.exceptions import ConflictException, NotFoundException

def get_usuario_by_id(db: Session, usuario_id: UUID) -> Optional[Usuario]:
    """
    Objetivo: Busca um usuário pelo ID.
    Parâmetros: db (Session), usuario_id (UUID).
    Retorno: Modelo Usuario ou None se não encontrado.
    Lógica: db.query(Usuario).filter(Usuario.id == usuario_id).first()
    """
    return db.query(Usuario).filter(Usuario.id == usuario_id).first()

def get_usuario_by_email(db: Session, email: str) -> Optional[Usuario]:
    """
    Objetivo: Busca um usuário pelo email. Usado no processo de autenticação.
    Parâmetros: db (Session), email (str).
    Retorno: Modelo Usuario ou None.
    Lógica: db.query(Usuario).filter(Usuario.email == email).first()
    """
    return db.query(Usuario).filter(Usuario.email == email).first()

def list_usuarios(db: Session, skip: int = 0, limit: int = 20, papel: Optional[str] = None) -> List[Usuario]:
    """
    Objetivo: Lista usuários com paginação e filtro opcional por papel.
    Parâmetros: db, skip (offset), limit (máximo de resultados), papel (filtro opcional).
    Retorno: Lista de modelos Usuario.
    Lógica: Constrói query com filter opcional por papel. Aplica .offset(skip).limit(limit).all()
    """
    query = db.query(Usuario)
    if papel:
        query = query.filter(Usuario.papel == papel)
    return query.offset(skip).limit(limit).all()

def create_usuario(db: Session, dados: UsuarioCreate) -> Usuario:
    """
    Objetivo: Cria um novo usuário no banco de dados.
    Parâmetros: db (Session), dados (UsuarioCreate schema).
    Retorno: Modelo Usuario criado.
    Lógica:
    - Verifica se email já existe (lança ConflictException se sim).
    - Gera hash da senha via hash_password().
    - Cria instância Usuario, faz db.add(), db.commit(), db.refresh().
    """
    if get_usuario_by_email(db, dados.email):
        raise ConflictException("Email já está em uso")

    if dados.matricula_unb and db.query(Usuario).filter(Usuario.matricula_unb == dados.matricula_unb).first():
        raise ConflictException("Matrícula UnB já está em uso")

    hashed_pwd = hash_password(dados.senha)
    novo_usuario = Usuario(
        nome=dados.nome,
        email=dados.email,
        senha_hash=hashed_pwd,
        matricula_unb=dados.matricula_unb,
        papel=dados.papel,
        data_nascimento=dados.data_nascimento,
        telefone=dados.telefone
    )
    db.add(novo_usuario)
    db.commit()
    db.refresh(novo_usuario)
    return novo_usuario

def update_usuario(db: Session, usuario_id: UUID, dados: UsuarioUpdate) -> Usuario:
    """
    Objetivo: Atualiza campos do perfil de um usuário (somente campos não-nulos do schema).
    Parâmetros: db, usuario_id, dados (UsuarioUpdate schema).
    Retorno: Modelo Usuario atualizado.
    Lógica:
    - Busca o usuário; lança NotFoundException se não existir.
    - Itera sobre dados.model_dump(exclude_unset=True) e atualiza os campos.
    - Faz db.commit(), db.refresh().
    """
    usuario = get_usuario_by_id(db, usuario_id)
    if not usuario:
        raise NotFoundException("Usuário", str(usuario_id))
    
    update_data = dados.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(usuario, key, value)
    
    db.commit()
    db.refresh(usuario)
    return usuario

def update_foto_perfil(db: Session, usuario_id: UUID, foto_bytes: bytes, mime_type: str) -> Usuario:
    """
    Objetivo: Atualiza o dado binário BYTEA da foto de perfil do usuário.
    Parâmetros: db, usuario_id, foto_bytes (bytes — conteúdo binário da imagem), mime_type (str).
    Retorno: Modelo Usuario atualizado.
    Lógica:
    - Busca o usuário; lança NotFoundException se não existir.
    - Atribui usuario.foto_perfil = foto_bytes e usuario.foto_mime_type = mime_type.
    - Faz db.commit(), db.refresh().
    """
    usuario = get_usuario_by_id(db, usuario_id)
    if not usuario:
        raise NotFoundException("Usuário", str(usuario_id))
    
    usuario.foto_perfil = foto_bytes
    usuario.foto_mime_type = mime_type
    db.commit()
    db.refresh(usuario)
    return usuario

def get_foto_perfil(db: Session, usuario_id: UUID) -> Optional[Tuple[bytes, str]]:
    """
    Objetivo: Retorna os bytes e mime_type da foto de perfil de um usuário.
    Parâmetros: db, usuario_id.
    Retorno: Tupla (bytes, str) com os dados binários e MIME type, ou None se sem foto.
    Lógica: Query somente nas colunas foto_perfil e foto_mime_type para evitar carregar dado grande desnecessariamente.
    """
    usuario = db.query(Usuario.foto_perfil, Usuario.foto_mime_type).filter(Usuario.id == usuario_id).first()
    if usuario and usuario.foto_perfil and usuario.foto_mime_type:
        return usuario.foto_perfil, usuario.foto_mime_type
    return None

def delete_usuario(db: Session, usuario_id: UUID) -> None:
    """
    Objetivo: Desativa um usuário (soft delete — define ativo=False).
    Parâmetros: db, usuario_id.
    Retorno: None.
    Lógica: Busca o usuário, define usuario.ativo = False, faz commit.
    """
    usuario = get_usuario_by_id(db, usuario_id)
    if not usuario:
        raise NotFoundException("Usuário", str(usuario_id))
    usuario.ativo = False
    db.commit()
