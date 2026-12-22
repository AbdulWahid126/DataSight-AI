import os
from functools import lru_cache
from dotenv import load_dotenv

load_dotenv()


class Settings:
    def __init__(self) -> None:
        self.supabase_url: str = os.environ.get("SUPABASE_URL", "").strip()
        self.supabase_anon_key: str = os.environ.get("SUPABASE_ANON_KEY", "").strip()
        self.supabase_service_role_key: str = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
        self.gemini_api_key: str = os.environ.get("GEMINI_API_KEY", "").strip()
        self.gemini_model: str = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
        self.port: int = int(os.environ.get("PORT", "8000"))
        self.max_upload_mb: int = int(os.environ.get("MAX_UPLOAD_MB", "25"))
        self.max_upload_bytes: int = self.max_upload_mb * 1024 * 1024

        raw_origins = os.environ.get(
            "CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
        )
        self.cors_origins: list[str] = [
            o.strip() for o in raw_origins.split(",") if o.strip()
        ]

    @property
    def supabase_configured(self) -> bool:
        return bool(
            self.supabase_url
            and self.supabase_service_role_key
            and "your-project-ref" not in self.supabase_url
        )


@lru_cache
def get_settings() -> Settings:
    return Settings()
