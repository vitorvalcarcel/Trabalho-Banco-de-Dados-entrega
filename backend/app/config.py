from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    """
    Objetivo: Classe de configurações tipadas carregadas do .env.
    Campos obrigatórios:
    - DATABASE_URL: str — URL de conexão do PostgreSQL.
    - SECRET_KEY: str — Chave secreta para assinar JWTs.
    - ALGORITHM: str — Algoritmo JWT (padrão: HS256).
    - ACCESS_TOKEN_EXPIRE_MINUTES: int — Expiração do access token.
    - REFRESH_TOKEN_EXPIRE_DAYS: int — Expiração do refresh token.
    - CORS_ORIGINS: str — Origens permitidas no CORS, separadas por vírgula (ver cors_origins_list).
    - APP_ENV: str — Ambiente (development, production).
    - APP_DEBUG: bool — Modo debug.
    Lógica: Usa model_config = SettingsConfigDict(env_file=".env").
    """
    DATABASE_URL: str
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    CORS_ORIGINS: str = "http://localhost:5173"
    APP_ENV: str = "development"
    APP_DEBUG: bool = True

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    @property
    def cors_origins_list(self) -> list[str]:
        # CORS_ORIGINS fica como string (ex: "http://a,http://b") no .env porque
        # pydantic-settings 2.2.1 exige JSON para campos list[str] no dotenv,
        # o que não bate com o formato documentado no .env.example.
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]

@lru_cache()
def get_settings() -> Settings:
    """
    Objetivo: Retorna instância singleton de Settings. Usa lru_cache para não recarregar .env a cada chamada.
    Parâmetros: Nenhum.
    Retorno: Instância de Settings.
    Lógica: Decorada com @lru_cache(). Instancia Settings() na primeira chamada.
    """
    return Settings()
