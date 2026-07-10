from uuid import UUID
from typing import List, Optional
from sqlalchemy.orm import Session
from app.models.tag import Tag
from app.models.pergunta_forum import PerguntaForum
from app.schemas.tag import TagCreate
from app.core.exceptions import ConflictException, NotFoundException

def get_tag_by_id(db: Session, tag_id: UUID) -> Optional[Tag]:
    """Busca uma tag do fórum por ID."""
    return db.query(Tag).filter(Tag.id == tag_id).first()

def list_tags(db: Session) -> List[Tag]:
    """Lista todas as tags do fórum."""
    return db.query(Tag).order_by(Tag.nome).all()

def create_tag(db: Session, dados: TagCreate) -> Tag:
    """Cria uma nova tag para o fórum."""
    if db.query(Tag).filter(Tag.nome == dados.nome).first():
        raise ConflictException(f"Tag '{dados.nome}' já existe.")

    nova_tag = Tag(nome=dados.nome, cor=dados.cor)
    db.add(nova_tag)
    db.commit()
    db.refresh(nova_tag)
    return nova_tag

def deletar_tag(db: Session, tag_id: UUID) -> None:
    """Remove uma tag do fórum."""
    tag = get_tag_by_id(db, tag_id)
    if not tag:
        raise NotFoundException("Tag", str(tag_id))
    db.delete(tag)
    db.commit()

def associar_tags_a_pergunta(db: Session, pergunta: PerguntaForum, tag_ids: List[UUID]) -> None:
    """Associa uma lista de tags a uma pergunta do fórum (relação N:N)."""
    if not tag_ids:
        return
    tags = db.query(Tag).filter(Tag.id.in_(tag_ids)).all()
    pergunta.tags = tags
