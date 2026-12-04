from functools import lru_cache
from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    app_env: str = Field(default="development", alias="APP_ENV")
    app_name: str = Field(default="AARVIA", alias="APP_NAME")
    api_v1_prefix: str = Field(default="/api/v1", alias="API_V1_PREFIX")

    database_url: str = Field(
        default="sqlite+pysqlite:///./aarvia_dev.db",
        alias="DATABASE_URL",
    )

    jwt_secret_key: str = Field(
        default="dev-only-insecure-secret-change-in-production-32chars",
        alias="JWT_SECRET_KEY",
    )
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = Field(default=60, alias="ACCESS_TOKEN_EXPIRE_MINUTES")

    frontend_origin: str = Field(default="http://localhost:5173", alias="FRONTEND_ORIGIN")

    ai_provider: str = Field(default="openai_compatible", alias="AI_PROVIDER")
    ai_base_url: str = Field(default="https://api.openai.com/v1", alias="AI_BASE_URL")
    ai_api_key: str = Field(default="", alias="AI_API_KEY")
    ai_model: str = Field(default="gpt-4o-mini", alias="AI_MODEL")
    ai_mock_mode: bool = Field(default=True, alias="AI_MOCK_MODE")
    ai_temperature: float = Field(default=0.7, ge=0.0, le=2.0, alias="AI_TEMPERATURE")
    ai_max_tokens: int = Field(default=800, ge=64, le=4096, alias="AI_MAX_TOKENS")

    smtp_enabled: bool = Field(default=False, alias="SMTP_ENABLED")
    smtp_host: str = Field(default="", alias="SMTP_HOST")

    max_request_body_bytes: int = Field(default=1_048_576, alias="MAX_REQUEST_BODY_BYTES")
    max_upload_bytes: int = Field(default=5_242_880, alias="MAX_UPLOAD_BYTES")  # 5 MB
    max_extracted_chars: int = Field(default=60_000, alias="MAX_EXTRACTED_CHARS")
    upload_storage_dir: str = Field(default="./private_uploads", alias="UPLOAD_STORAGE_DIR")
    enable_docs_in_prod: bool = Field(default=False, alias="ENABLE_DOCS_IN_PROD")

    log_level: str = Field(default="INFO", alias="LOG_LEVEL")

    @property
    def cors_origins(self) -> list[str]:
        return [o.strip() for o in self.frontend_origin.split(",") if o.strip()]

    @property
    def effective_ai_mock_mode(self) -> bool:
        # Never claim live AI if no API key is configured
        return self.ai_mock_mode or not bool(self.ai_api_key.strip())

    @model_validator(mode="after")
    def validate_production_secrets(self) -> "Settings":
        if self.app_env.lower() == "production":
            if "change-in-production" in self.jwt_secret_key or len(self.jwt_secret_key.strip()) < 32:
                raise ValueError("JWT_SECRET_KEY must be set to a strong 32+ character secret in production")
            if self.database_url.startswith("sqlite"):
                raise ValueError("DATABASE_URL must point to PostgreSQL in production")
        return self


@lru_cache
def get_settings() -> Settings:
    return Settings()
