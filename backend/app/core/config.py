import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "Helpdesk Ticketing System"
    API_V1_STR: str = "/api/v1"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "your-secret-key-for-dev-only")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # DB Strategy: SQLite by default, Postgres for Docker
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./helpdesk.db")
    
    class Config:
        case_sensitive = True

settings = Settings()
