import logging
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, usuarios, disciplinas, semestres, ofertas_monitoria, matriculas, horarios, slots, agendamentos, forum_perguntas, forum_respostas, tags

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)

logging.getLogger("sqlalchemy.engine").propagate = False

def create_application() -> FastAPI:
    """
    Objetivo: Fábrica da instância FastAPI. Centraliza a configuração da aplicação.
    Parâmetros: Nenhum.
    Retorno: Instância configurada de FastAPI.
    Lógica:
    - Instancia FastAPI com metadados (title, description, version).
    - Configura CORSMiddleware com as origens permitidas da config.
    - Inclui todos os roteadores (auth, usuarios, disciplinas, etc.) com prefixo '/api/v1'.
    - Todos os endpoints da API são versionados sob `/api/v1/`.
    - Registra handler global para HTTPException e exceções customizadas.
    - Registra evento de startup (verificar conexão com o banco).
    """
    app = FastAPI(
        title="Sistema de Gestão de Monitorias UnB",
        description="Facilita a comunicação entre alunos, monitores e professores na UnB.",
        version="1.0.0"
    )

    # Configuração de CORS, handlers e routers
    from app.config import get_settings
    settings = get_settings()

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    from app.core.exceptions import database_exception_handler
    from sqlalchemy.exc import DBAPIError
    app.add_exception_handler(DBAPIError, database_exception_handler)

    app.include_router(auth.router, prefix="/api/v1")
    app.include_router(usuarios.router, prefix="/api/v1")
    app.include_router(disciplinas.router, prefix="/api/v1")
    app.include_router(semestres.router, prefix="/api/v1")
    app.include_router(ofertas_monitoria.router, prefix="/api/v1")
    app.include_router(matriculas.router, prefix="/api/v1")
    app.include_router(horarios.router, prefix="/api/v1")
    app.include_router(slots.router, prefix="/api/v1")
    app.include_router(agendamentos.router, prefix="/api/v1")
    app.include_router(forum_perguntas.router, prefix="/api/v1")
    app.include_router(forum_respostas.router, prefix="/api/v1")
    app.include_router(tags.router, prefix="/api/v1")

    return app

app = create_application()

@app.on_event("startup")
async def on_startup():
    """
    Objetivo: Executado na inicialização do servidor. Verifica conexão com PostgreSQL.
    Parâmetros: Nenhum.
    Retorno: Nenhum (side effect: log de conexão bem-sucedida ou erro crítico).
    Lógica:
    - Tenta executar SELECT 1 no banco via SQLAlchemy.
    - Se falhar, loga o erro e encerra a aplicação (exit code 1).
    """
    import logging
    import sys
    from sqlalchemy import text
    from app.db.session import engine

    logger = logging.getLogger(__name__)
    
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        logger.info("Conexão com PostgreSQL bem-sucedida.")
    except Exception as e:
        logger.critical(f"Falha ao conectar no PostgreSQL: {e}")
        sys.exit(1)
