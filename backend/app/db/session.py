from typing import Generator
from sqlalchemy import create_engine, Engine
from sqlalchemy.orm import Session, sessionmaker
from app.config import Settings, get_settings

def create_engine_from_settings(settings: Settings) -> Engine:
    """
    Objetivo: Cria o engine SQLAlchemy a partir da DATABASE_URL das configurações.
    Parâmetros:
    - settings: Settings — Configurações da aplicação.
    Retorno: Engine do SQLAlchemy configurado.
    Lógica:
    - Usa create_engine() com a DATABASE_URL.
    - Configura pool_size=10, max_overflow=20, pool_pre_ping=True.
    - Em modo debug, ativa echo=True para logar SQL no console.
    """
    return create_engine(
        settings.DATABASE_URL,
        pool_size=10,
        max_overflow=20,
        pool_pre_ping=True,
        echo=settings.APP_DEBUG
    )

# Cria a engine e a fábrica de sessões
settings = get_settings()
engine = create_engine_from_settings(settings)

# Fábrica de sessões do SQLAlchemy configurada com autocommit=False, autoflush=False.
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db() -> Generator[Session, None, None]:
    """
    Objetivo: Dependência injetável do FastAPI para fornecer uma sessão de banco de dados por requisição.
    Parâmetros: Nenhum.
    Retorno: Generator que fornece Session e garante fechamento via finally.
    Lógica:
    - Cria uma SessionLocal().
    - Faz yield da sessão para a rota.
    - No bloco finally, chama db.close() para devolver a conexão ao pool.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
