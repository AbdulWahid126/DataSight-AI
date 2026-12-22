from fastapi import APIRouter, Depends

from app.auth import get_current_user
from app.schemas import AuthenticatedUser, SettingsUpdateRequest
from app.services.data_analysis import evict_user_datasets
from app.supabase_client import (
    CHARTS_BUCKET,
    DATASETS_BUCKET,
    get_supabase_admin,
    remove_files,
)

router = APIRouter(prefix="/api", tags=["settings"])

DEFAULT_SETTINGS = {
    "theme": "dark",
    "notifications": True,
    "auto_save": True,
}


@router.get("/settings")
def get_settings(user: AuthenticatedUser = Depends(get_current_user)):
    client = get_supabase_admin()
    res = (
        client.table("user_settings")
        .select("theme, notifications, auto_save")
        .eq("user_id", user.id)
        .limit(1)
        .execute()
    )
    row = (res.data or [None])[0]
    settings = row if row else DEFAULT_SETTINGS.copy()
    return {"success": True, "settings": settings}


@router.put("/settings")
def update_settings(
    payload: SettingsUpdateRequest,
    user: AuthenticatedUser = Depends(get_current_user),
):
    client = get_supabase_admin()
    existing_res = (
        client.table("user_settings")
        .select("theme, notifications, auto_save")
        .eq("user_id", user.id)
        .limit(1)
        .execute()
    )
    merged = (existing_res.data or [DEFAULT_SETTINGS.copy()])[0].copy()

    if payload.theme is not None:
        merged["theme"] = payload.theme
    if payload.notifications is not None:
        merged["notifications"] = payload.notifications
    if payload.auto_save is not None:
        merged["auto_save"] = payload.auto_save

    record = {"user_id": user.id, **merged}
    client.table("user_settings").upsert(record, on_conflict="user_id").execute()
    return {"success": True, "settings": merged}


@router.post("/reset-account-data")
def reset_account_data(user: AuthenticatedUser = Depends(get_current_user)):
    client = get_supabase_admin()

    ds_res = (
        client.table("datasets").select("storage_path").eq("user_id", user.id).execute()
    )
    ds_paths = [d["storage_path"] for d in (ds_res.data or []) if d.get("storage_path")]

    ch_res = (
        client.table("dataset_charts")
        .select("storage_path")
        .eq("user_id", user.id)
        .execute()
    )
    ch_paths = [c["storage_path"] for c in (ch_res.data or []) if c.get("storage_path")]

    client.table("datasets").delete().eq("user_id", user.id).execute()
    client.table("user_settings").delete().eq("user_id", user.id).execute()

    remove_files(DATASETS_BUCKET, ds_paths)
    remove_files(CHARTS_BUCKET, ch_paths)
    evict_user_datasets(user.id)

    return {"success": True, "message": "Account data and settings reset."}
