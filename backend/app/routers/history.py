from fastapi import APIRouter, Depends

from app.auth import get_current_user
from app.schemas import AuthenticatedUser
from app.services.data_analysis import evict_user_datasets
from app.supabase_client import (
    CHARTS_BUCKET,
    DATASETS_BUCKET,
    get_supabase_admin,
    remove_files,
)

router = APIRouter(prefix="/api", tags=["history"])


@router.get("/history")
def get_history(user: AuthenticatedUser = Depends(get_current_user)):
    client = get_supabase_admin()

    datasets_res = (
        client.table("datasets")
        .select("id, filename, row_count, col_count, created_at")
        .eq("user_id", user.id)
        .order("created_at", desc=True)
        .execute()
    )
    datasets = datasets_res.data or []
    if not datasets:
        return {"success": True, "history": []}

    chats_res = (
        client.table("chat_messages")
        .select("dataset_id")
        .eq("user_id", user.id)
        .eq("role", "user")
        .execute()
    )
    q_counts: dict[str, int] = {}
    for item in chats_res.data or []:
        did = item["dataset_id"]
        q_counts[did] = q_counts.get(did, 0) + 1

    charts_res = (
        client.table("dataset_charts")
        .select("dataset_id")
        .eq("user_id", user.id)
        .execute()
    )
    c_counts: dict[str, int] = {}
    for item in charts_res.data or []:
        did = item["dataset_id"]
        c_counts[did] = c_counts.get(did, 0) + 1

    history = [
        {
            "id": d["id"],
            "name": d["filename"],
            "rows": d["row_count"],
            "cols": d["col_count"],
            "uploadDate": d["created_at"],
            "questions": q_counts.get(d["id"], 0),
            "charts": c_counts.get(d["id"], 0),
        }
        for d in datasets
    ]
    return {"success": True, "history": history}


@router.delete("/history")
def clear_history(user: AuthenticatedUser = Depends(get_current_user)):
    client = get_supabase_admin()

    datasets_res = (
        client.table("datasets")
        .select("id, storage_path")
        .eq("user_id", user.id)
        .execute()
    )
    ds_paths = [d["storage_path"] for d in (datasets_res.data or []) if d.get("storage_path")]

    charts_res = (
        client.table("dataset_charts")
        .select("storage_path")
        .eq("user_id", user.id)
        .execute()
    )
    chart_paths = [c["storage_path"] for c in (charts_res.data or []) if c.get("storage_path")]

    client.table("datasets").delete().eq("user_id", user.id).execute()

    remove_files(DATASETS_BUCKET, ds_paths)
    remove_files(CHARTS_BUCKET, chart_paths)
    evict_user_datasets(user.id)

    return {"success": True, "message": "All dataset history cleared."}
