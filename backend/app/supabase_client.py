from functools import lru_cache
from fastapi import HTTPException, status
from supabase import Client, create_client

from app.config import get_settings

DATASETS_BUCKET = "datasets"
CHARTS_BUCKET = "charts"
SIGNED_URL_TTL_SECONDS = 3600


@lru_cache
def get_supabase_admin() -> Client:
    settings = get_settings()
    if not settings.supabase_configured:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=(
                "Supabase is not configured on the backend. "
                "Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in backend/.env."
            ),
        )
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


def upload_bytes(bucket: str, path: str, data: bytes, content_type: str) -> None:
    client = get_supabase_admin()
    client.storage.from_(bucket).upload(
        path=path,
        file=data,
        file_options={"content-type": content_type, "upsert": "true"},
    )


def download_bytes(bucket: str, path: str) -> bytes:
    client = get_supabase_admin()
    return client.storage.from_(bucket).download(path)


def remove_files(bucket: str, paths: list[str]) -> None:
    clean_paths = [p for p in paths if p]
    if not clean_paths:
        return
    try:
        client = get_supabase_admin()
        client.storage.from_(bucket).remove(clean_paths)
    except Exception:
        # Best-effort cleanup so DB deletes don't fail on already-missing blobs.
        pass


def create_signed_url(bucket: str, path: str, expires_in: int = SIGNED_URL_TTL_SECONDS) -> str:
    client = get_supabase_admin()
    res = client.storage.from_(bucket).create_signed_url(path, expires_in)
    if isinstance(res, dict):
        return res.get("signedURL") or res.get("signedUrl") or ""
    return getattr(res, "signed_url", "") or ""
