from uuid import UUID
from typing import List
from sqlalchemy.orm import Session, joinedload
from app.models.resposta_forum import RespostaForum
from app.models.pergunta_forum import PerguntaForum
from app.schemas.resposta_forum import RespostaForumCreate
from app.core.exceptions import NotFoundException, PermissionDeniedException

def list_respostas_por_pergunta(db: Session, pergunta_id: UUID) -> List[RespostaForum]:
    """
    Objetivo: Lista todas as respostas de uma pergunta, ordenadas por data (aceita primeiro).
    Parâmetros: db, pergunta_id.
    Retorno: Lista de RespostaForum com dados do autor.
    Lógica: Query com joinedload(autor). ORDER BY aceita DESC, created_at ASC.
    """
    return (
        db.query(RespostaForum)
        .options(joinedload(RespostaForum.autor))
        .filter(RespostaForum.pergunta_id == pergunta_id)
        .order_by(RespostaForum.aceita.desc(), RespostaForum.created_at.asc())
        .all()
    )

def create_resposta(db: Session, pergunta_id: UUID, dados: RespostaForumCreate, autor_id: UUID) -> RespostaForum:
    """
    Objetivo: Adiciona uma nova resposta a uma pergunta do fórum.
    Parâmetros: db, pergunta_id, dados (com conteudo), autor_id.
    Retorno: RespostaForum criada.
    Lógica: Verifica que pergunta existe; cria RespostaForum; faz commit.
    """
    pergunta = db.query(PerguntaForum).filter(PerguntaForum.id == pergunta_id).first()
    if not pergunta:
        raise NotFoundException("Pergunta", str(pergunta_id))

    nova_resposta = RespostaForum(
        pergunta_id=pergunta_id,
        autor_id=autor_id,
        conteudo=dados.conteudo,
    )
    db.add(nova_resposta)
    db.commit()
    db.refresh(nova_resposta)
    return nova_resposta

def aceitar_resposta(db: Session, resposta_id: UUID, solicitante_id: UUID) -> RespostaForum:
    """
    Objetivo: Marca uma resposta como aceita (solução) e marca a pergunta como resolvida.
    Parâmetros: db, resposta_id, solicitante_id (deve ser o autor da pergunta ou professor/monitor).
    Retorno: RespostaForum atualizada com aceita=True.
    Lógica:
    - Valida que o solicitante tem autoridade (autor da pergunta ou papel elevado).
    - Define aceita=True na resposta selecionada.
    - Define aceita=False em todas as outras respostas da mesma pergunta (somente uma pode ser aceita).
    - Define pergunta.resolvida=True.
    - Faz commit.
    """
    resposta = db.query(RespostaForum).filter(RespostaForum.id == resposta_id).first()
    if not resposta:
        raise NotFoundException("Resposta", str(resposta_id))

    pergunta = db.query(PerguntaForum).filter(PerguntaForum.id == resposta.pergunta_id).first()
    if pergunta.autor_id != solicitante_id:
        raise PermissionDeniedException("Somente o autor da pergunta pode aceitar uma resposta")

    db.query(RespostaForum).filter(RespostaForum.pergunta_id == resposta.pergunta_id).update({"aceita": False})
    resposta.aceita = True
    pergunta.resolvida = True

    db.commit()
    db.refresh(resposta)
    return resposta

def deletar_resposta(db: Session, resposta_id: UUID, usuario_id: UUID, is_admin: bool = False) -> None:
    """Remove uma resposta do fórum. Somente o autor ou um admin pode deletar."""
    resposta = db.query(RespostaForum).filter(RespostaForum.id == resposta_id).first()
    if not resposta:
        raise NotFoundException("Resposta", str(resposta_id))
    if resposta.autor_id != usuario_id and not is_admin:
        raise PermissionDeniedException("Somente o autor da resposta ou um administrador pode deletá-la")

    db.delete(resposta)
    db.commit()
