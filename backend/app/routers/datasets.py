import os
import uuid
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from fastapi.responses import JSONResponse
import pandas as pd

from app.auth import get_current_user
from app.config import get_settings
from app.schemas import AuthenticatedUser
from app.services.data_analysis import (
    build_summary_and_preview,
    cache_dataset,
    evict_dataset,
    get_cached_dataset,
    parse_csv_bytes,
)
from app.supabase_client import (
    CHARTS_BUCKET,
    DATASETS_BUCKET,
    create_signed_url,
    download_bytes,
    get_supabase_admin,
    remove_files,
    upload_bytes,
)
from app.utils.file_handler import validate_upload_metadata

router = APIRouter(prefix="/api", tags=["datasets"])

SAMPLE_CSV_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)), "static", "sample_data.csv"
)


def _format_summary(row: dict) -> dict:
    return {
        "total_rows": row["row_count"],
        "total_columns": row["col_count"],
        "columns": row.get("columns") or [],
        "missing_values": row["missing_values"],
        "numeric_columns": row["numeric_columns"],
        "categorical_columns": row["categorical_columns"],
        "memory_usage_mb": row["memory_usage_mb"],
        "duplicate_rows": row["duplicate_rows"],
    }


def get_owned_dataset_row(user_id: str, dataset_id: str) -> dict:
    client = get_supabase_admin()
    res = (
        client.table("datasets")
        .select("*")
        .eq("id", dataset_id)
        .eq("user_id", user_id)
        .limit(1)
        .execute()
    )
    rows = res.data or []
    if not rows:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Dataset not found or access denied.",
        )
    return rows[0]


def load_user_dataset_df(user_id: str, dataset_id: str) -> tuple[pd.DataFrame, dict]:
    row = get_owned_dataset_row(user_id, dataset_id)
    cached_df, _ = get_cached_dataset(user_id, dataset_id)
    if cached_df is not None:
        return cached_df, row

    raw_bytes = download_bytes(DATASETS_BUCKET, row["storage_path"])
    ok, df_or_error = parse_csv_bytes(raw_bytes)
    if not ok or isinstance(df_or_error, str):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(df_or_error),
        )
    cache_dataset(user_id, dataset_id, df_or_error, row["filename"])
    return df_or_error, row


def _ingest_csv_for_user(user: AuthenticatedUser, raw_bytes: bytes, filename: str) -> dict:
    ok, df_or_error = parse_csv_bytes(raw_bytes)
    if not ok or isinstance(df_or_error, str):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(df_or_error),
        )

    df = df_or_error
    summary, preview = build_summary_and_preview(df)
    dataset_id = str(uuid.uuid4())
    storage_path = f"{user.id}/{dataset_id}.csv"

    upload_bytes(DATASETS_BUCKET, storage_path, raw_bytes, "text/csv")

    client = get_supabase_admin()
    record = {
        "id": dataset_id,
        "user_id": user.id,
        "filename": filename,
        "storage_path": storage_path,
        "row_count": summary["total_rows"],
        "col_count": summary["total_columns"],
        "missing_values": summary["missing_values"],
        "numeric_columns": summary["numeric_columns"],
        "categorical_columns": summary["categorical_columns"],
        "duplicate_rows": summary["duplicate_rows"],
        "memory_usage_mb": summary["memory_usage_mb"],
        "columns": summary["columns"],
        "preview": preview,
    }
    try:
        client.table("datasets").insert(record).execute()
    except Exception as e:
        remove_files(DATASETS_BUCKET, [storage_path])
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save dataset metadata: {str(e)}",
        )

    cache_dataset(user.id, dataset_id, df, filename)

    return {
        "success": True,
        "message": "Dataset uploaded and saved successfully.",
        "file_id": dataset_id,
        "filename": filename,
        "summary": summary,
        "preview": preview,
    }


@router.post("/upload")
async def upload_file(
    file: UploadFile = File(...),
    user: AuthenticatedUser = Depends(get_current_user),
):
    settings = get_settings()
    raw_bytes = await file.read()
    is_valid, msg = validate_upload_metadata(
        file.filename, len(raw_bytes), settings.max_upload_bytes
    )
    if not is_valid:
        status_code = (
            status.HTTP_413_REQUEST_ENTITY_TOO_LARGE
            if "exceeds" in msg.lower()
            else status.HTTP_400_BAD_REQUEST
        )
        return JSONResponse(
            status_code=status_code,
            content={"success": False, "message": msg},
        )

    filename = os.path.basename(file.filename or "dataset.csv")
    return _ingest_csv_for_user(user, raw_bytes, filename)


@router.post("/load-sample")
def load_sample(user: AuthenticatedUser = Depends(get_current_user)):
    if not os.path.exists(SAMPLE_CSV_PATH):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Sample dataset not found.",
        )
    with open(SAMPLE_CSV_PATH, "rb") as f:
        raw_bytes = f.read()
    return _ingest_csv_for_user(user, raw_bytes, "sample_sales_data.csv")


@router.get("/datasets")
def list_datasets(user: AuthenticatedUser = Depends(get_current_user)):
    client = get_supabase_admin()
    res = (
        client.table("datasets")
        .select("id, filename, row_count, col_count, missing_values, memory_usage_mb, created_at")
        .eq("user_id", user.id)
        .order("created_at", desc=True)
        .execute()
    )
    return {"success": True, "datasets": res.data or []}


@router.get("/dataset/{file_id}")
def get_dataset_state(file_id: str, user: AuthenticatedUser = Depends(get_current_user)):
    """Return full persisted dataset state (summary, preview, analysis, chart, chat, insights)."""
    row = get_owned_dataset_row(user.id, file_id)
    client = get_supabase_admin()

    analysis_res = (
        client.table("dataset_analyses")
        .select("analysis, suggested_questions, updated_at")
        .eq("dataset_id", file_id)
        .eq("user_id", user.id)
        .limit(1)
        .execute()
    )
    analysis_row = (analysis_res.data or [None])[0]

    chart_res = (
        client.table("dataset_charts")
        .select("id, chart_type, explanation, storage_path, created_at")
        .eq("dataset_id", file_id)
        .eq("user_id", user.id)
        .order("created_at", desc=True)
        .limit(1)
        .execute()
    )
    chart_row = (chart_res.data or [None])[0]
    chart_payload = None
    if chart_row:
        signed_url = create_signed_url(CHARTS_BUCKET, chart_row["storage_path"])
        chart_payload = {
            "id": chart_row["id"],
            "chart_type": chart_row["chart_type"],
            "explanation": chart_row["explanation"],
            "chart_url": signed_url,
            "created_at": chart_row["created_at"],
        }

    chats_res = (
        client.table("chat_messages")
        .select("id, role, content, confidence, confidence_label, created_at")
        .eq("dataset_id", file_id)
        .eq("user_id", user.id)
        .order("created_at", desc=False)
        .execute()
    )

    insights_res = (
        client.table("ai_insights")
        .select(
            "executive_summary, key_findings, recommendations, potential_risks, plain_english_explanation, updated_at"
        )
        .eq("dataset_id", file_id)
        .eq("user_id", user.id)
        .limit(1)
        .execute()
    )
    insights_row = (insights_res.data or [None])[0]

    return {
        "success": True,
        "file_id": row["id"],
        "filename": row["filename"],
        "created_at": row["created_at"],
        "summary": _format_summary(row),
        "preview": row.get("preview") or [],
        "analysis": analysis_row["analysis"] if analysis_row else None,
        "suggested_questions": analysis_row["suggested_questions"] if analysis_row else [],
        "chart": chart_payload,
        "chat_messages": chats_res.data or [],
        "ai_insights": insights_row,
    }


@router.delete("/dataset/{file_id}")
def delete_dataset(file_id: str, user: AuthenticatedUser = Depends(get_current_user)):
    row = get_owned_dataset_row(user.id, file_id)
    client = get_supabase_admin()

    charts_res = (
        client.table("dataset_charts")
        .select("storage_path")
        .eq("dataset_id", file_id)
        .eq("user_id", user.id)
        .execute()
    )
    chart_paths = [c["storage_path"] for c in (charts_res.data or []) if c.get("storage_path")]

    client.table("datasets").delete().eq("id", file_id).eq("user_id", user.id).execute()

    remove_files(DATASETS_BUCKET, [row["storage_path"]])
    remove_files(CHARTS_BUCKET, chart_paths)
    evict_dataset(user.id, file_id)

    return {"success": True, "message": "Dataset deleted."}
