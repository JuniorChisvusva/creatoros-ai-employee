"""
Centralized settings, loaded from environment variables (.env in local dev).
Never hardcode secrets here — this file only defines *names and defaults*.
"""
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # App
    app_name: str = "CreatorOS AI Employee API"
    environment: str = "development"

    # Supabase
    supabase_url: str = ""
    supabase_service_role_key: str = ""
    supabase_jwt_secret: str = ""

    # Database (direct Postgres connection, used by SQLAlchemy)
    database_url: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/creatoros"

    # AI providers
    anthropic_api_key: str = ""
    openai_api_key: str = ""
    google_api_key: str = ""
    elevenlabs_api_key: str = ""
    flux_api_key: str = ""
    flux_model: str = "flux-pro-1.1"  # check https://docs.bfl.ai for current model slugs

    # Redis / queue
    redis_url: str = "redis://localhost:6379/0"

    # CORS
    frontend_origin: str = "http://localhost:3000"

    class Config:
        env_file = ".env"


settings = Settings()
