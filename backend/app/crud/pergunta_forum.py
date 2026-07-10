from uuid import UUID
from typing import List, Optional, Tuple
from sqlalchemy.orm import Session, joinedload, selectinload
from app.models.pergunta_forum import PerguntaForum
from app.models.resposta_forum import RespostaForum
from app.schemas.pergunta_forum import PerguntaForumCreate
from app.crud.tag import associar_tags_a_pergunta
from app.core.exceptions import NotFoundException, PermissionDeniedException

def list_perguntas(
    db: Session,
    disciplina_id: UUID,
    semestre_id: Optional[UUID] = None,
    tag_id: Optional[UUID] = None,
    apenas_nao_resolvidas: bool = False,
    skip: int = 0,
    limit: int = 20
) -> Tuple[List[PerguntaForum], int]:
    """
    Objetivo: Lista perguntas do fórum de uma disciplina com filtros e paginação.
    Parâmetros:
    - db: Session
    - disciplina_id: UUID — Filtra perguntas da disciplina (obrigatório).
    - semestre_id: UUID | None — Filtra perguntas de um semestre específico.
    - tag_id: UUID | None — Filtra perguntas com uma tag específica.
    - apenas_nao_resolvidas: bool — Retorna somente perguntas sem resposta aceita.
    - skip, limit: paginação.
    Retorno: Tupla (lista de PerguntaForum, total de resultados para paginação).
    Lógica:
    - Constrói query base filtrada por disciplina_id.
    - Aplica filtros opcionais encadeados.
    - Retorna count total (para paginação) e resultados paginados.
    """
    query = db.query(PerguntaForum).filter(PerguntaForum.disciplina_id == disciplina_id)

    if semestre_id:
        query = query.filter(PerguntaForum.semestre_id == semestre_id)
    if tag_id:
        query = query.filter(PerguntaForum.tags.any(id=tag_id))
    if apenas_nao_resolvidas:
        query = query.filter(PerguntaForum.resolvida.is_(False))

    total = query.count()

    perguntas = (
        query.options(joinedload(PerguntaForum.autor), selectinload(PerguntaForum.tags), selectinload(PerguntaForum.respostas))
        .order_by(PerguntaForum.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return perguntas, total

def get_pergunta_by_id(db: Session, pergunta_id: UUID) -> Optional[PerguntaForum]:
    """
    Objetivo: Busca uma pergunta pelo ID e incrementa o contador de views.
    Parâmetros: db, pergunta_id.
    Retorno: PerguntaForum com respostas e tags carregadas, ou None.
    Lógica:
    - Incrementa pergunta.views += 1 e faz commit antes de retornar.
    - Usa eager loading para respostas e tags.
    """
    pergunta = (
        db.query(PerguntaForum)
        .options(
            joinedload(PerguntaForum.autor),
            selectinload(PerguntaForum.tags),
            selectinload(PerguntaForum.respostas).joinedload(RespostaForum.autor),
        )
        .filter(PerguntaForum.id == pergunta_id)
        .first()
    )
    if not pergunta:
        return None

    pergunta.views += 1
    db.commit()
    db.refresh(pergunta)
    return pergunta

def create_pergunta(db: Session, dados: PerguntaForumCreate, autor_id: UUID) -> PerguntaForum:
    """
    Objetivo: Cria uma nova pergunta no fórum.
    Parâmetros: db, dados (PerguntaForumCreate com disciplina_id, titulo, conteudo, semestre_id, tag_ids), autor_id.
    Retorno: PerguntaForum criada.
    Lógica:
    - Cria PerguntaForum com autor_id, dados do schema e semestre_id (se fornecido).
    - Se dados.tag_ids fornecidos, busca e associa as Tags via relacionamento many-to-many.
    - Faz commit e refresh.
    """
    nova_pergunta = PerguntaForum(
        disciplina_id=dados.disciplina_id,
        autor_id=autor_id,
        semestre_id=dados.semestre_id,
        titulo=dados.titulo,
        conteudo=dados.conteudo,
    )
    db.add(nova_pergunta)
    db.flush()

    if dados.tag_ids:
        associar_tags_a_pergunta(db, nova_pergunta, dados.tag_ids)

    db.commit()
    db.refresh(nova_pergunta)
    return nova_pergunta

def marcar_como_resolvida(db: Session, pergunta_id: UUID, autor_id: UUID) -> PerguntaForum:
    """
    Objetivo: Marca uma pergunta como resolvida. Somente o autor ou monitor/professor pode fazer isso.
    Parâmetros: db, pergunta_id, autor_id (usuário realizando a ação).
    Retorno: PerguntaForum atualizada.
    Lógica: Valida autoridade, define resolvida=True, faz commit.
    """
    pergunta = db.query(PerguntaForum).filter(PerguntaForum.id == pergunta_id).first()
    if not pergunta:
        raise NotFoundException("Pergunta", str(pergunta_id))
    if pergunta.autor_id != autor_id:
        raise PermissionDeniedException("Somente o autor da pergunta pode marcá-la como resolvida")

    pergunta.resolvida = True
    db.commit()
    db.refresh(pergunta)
    return pergunta

def deletar_pergunta(db: Session, pergunta_id: UUID, usuario_id: UUID, is_admin: bool = False) -> None:
    """Remove uma pergunta do fórum. Somente o autor ou um admin pode deletar."""
    pergunta = db.query(PerguntaForum).filter(PerguntaForum.id == pergunta_id).first()
    if not pergunta:
        raise NotFoundException("Pergunta", str(pergunta_id))
    if pergunta.autor_id != usuario_id and not is_admin:
        raise PermissionDeniedException("Somente o autor da pergunta ou um administrador pode deletá-la")

    db.delete(pergunta)
    db.commit()
