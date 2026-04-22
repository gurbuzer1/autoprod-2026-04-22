from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    api_key: str = "changeme-local-dev-secret"
    db_path: str = "/data/contextpilot.db"
    chroma_path: str = "/data/chroma"
    host: str = "0.0.0.0"
    port: int = 8000

    class Config:
        env_file = ".env"


settings = Settings()
