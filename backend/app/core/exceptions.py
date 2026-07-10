import logging
from fastapi import HTTPException, Request, status
from fastapi.responses import JSONResponse
from sqlalchemy.exc import DBAPIError

logger = logging.getLogger(__name__)

class CredentialsException(HTTPException):
    """
    Objetivo: Exceção para erros de autenticação (token inválido, expirado, usuário não encontrado).
    Parâmetros: Nenhum (herda de HTTPException com status_code=401 e headers WWW-Authenticate).
    """
    def __init__(self):
        super().__init__(status_code=401, detail="Credenciais inválidas", headers={"WWW-Authenticate": "Bearer"})

class PermissionDeniedException(HTTPException):
    """
    Objetivo: Exceção para erros de autorização (usuário não tem permissão para a ação).
    Parâmetros: detail: str — Mensagem descritiva do erro.
    Lógica: HTTPException com status_code=403.
    """
    def __init__(self, detail: str = "Sem permissão para realizar esta ação"):
        super().__init__(status_code=403, detail=detail)

class NotFoundException(HTTPException):
    """
    Objetivo: Exceção para recursos não encontrados no banco de dados.
    Parâmetros:
    - resource_name: str — Nome do recurso (ex: 'Agendamento', 'Usuário').
    - resource_id: str — ID do recurso buscado.
    Lógica: HTTPException com status_code=404 e detail formatado.
    """
    def __init__(self, resource_name: str, resource_id: str):
        super().__init__(status_code=404, detail=f"{resource_name} com ID {resource_id} não encontrado")

class ConflictException(HTTPException):
    """
    Objetivo: Exceção para conflitos de dados (ex: email já cadastrado, conflito de horário).
    Parâmetros: detail: str — Descrição do conflito.
    Lógica: HTTPException com status_code=409.
    """
    def __init__(self, detail: str):
        super().__init__(status_code=409, detail=detail)

async def database_exception_handler(request: Request, exc: DBAPIError) -> JSONResponse:
    """
    Objetivo: Handler global para exceções do PostgreSQL (PL/pgSQL RAISE EXCEPTION).
    Parâmetros:
    - request: Request — A requisição FastAPI.
    - exc: DBAPIError — A exceção capturada (do SQLAlchemy).
    Retorno: JSONResponse com status e detalhe do erro.
    Lógica:
    - Verifica o SQLSTATE code da exceção PostgreSQL.
    - Mapeia P0001 → 404, P0002 → 409, P0003 → 403, P0010 → 409 (conflito de horário).
    - Retorna JSONResponse com status e mensagem legível.
    """
    # Loga a exceção original do PostgreSQL (com traceback) no terminal do backend,
    # já que sem isso um erro de banco vira um 500 mudo para quem está depurando.
    logger.error("Erro de banco de dados em %s %s", request.method, request.url.path, exc_info=exc)

    if hasattr(exc.orig, 'pgcode'):
        code = exc.orig.pgcode
        msg = exc.orig.diag.message_primary if hasattr(exc.orig, 'diag') else str(exc.orig)

        if code == 'P0001':
            return JSONResponse(status_code=404, content={"detail": msg})
        elif code in ('P0002', 'P0010', 'P0011'):
            return JSONResponse(status_code=409, content={"detail": msg})
        elif code == 'P0003':
            return JSONResponse(status_code=403, content={"detail": msg})
        elif code == '23505':  # unique_violation
            err_str = str(exc.orig).lower()
            if 'slot_id' in err_str or 'agendamento_slot_id_key' in err_str:
                return JSONResponse(status_code=409, content={"detail": "Já tem um agendamento nesse horário."})
            return JSONResponse(status_code=409, content={"detail": "Já existe um registro com esse valor único (ex: e-mail ou matrícula)."})
        elif code == '23503':  # foreign_key_violation
            return JSONResponse(status_code=409, content={"detail": "Operação viola uma referência com outro registro."})
        elif code == '23502':  # not_null_violation
            return JSONResponse(status_code=422, content={"detail": "Um campo obrigatório não foi informado."})

    # Generic fallback
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={"detail": "Erro interno de banco de dados"}
    )
