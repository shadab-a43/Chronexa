
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "Chronexa"
    APP_VERSION: str = "0.1.0"
    APP_DESCRIPTION: str = "Smart Academic Planner"

    DEBUG: bool = False

    DATABASE_URL: str = "sqlite:///./chronexa.db"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )


settings = Settings()
