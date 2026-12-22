import uuid
import numpy as np
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse

from app.auth import get_current_user
from app.routers.datasets import load_user_dataset_df
from app.schemas import AskRequest, AuthenticatedUser, DatasetRequest
from app.services.ai_service import GeminiError, GeminiService
from app.services.analysis_engine import IntelligentAnalyzer
from app.services.question_engine import QuestionEngine
from app.services.visualization_engine import VisualizationEngine
from app.supabase_client import (
    CHARTS_BUCKET,
    create_signed_url,
    get_supabase_admin,
    remove_files,
    upload_bytes,
)

router = APIRouter(prefix="/api", tags=["analysis"])


def generate_fallback_questions(
    columns: list[str], numeric_cols: list[str], categorical_cols: list[str]
) -> list[str]:
    if numeric_cols:
        stat_q = f"What is the average {numeric_cols[0]}?"
    elif columns:
        stat_q = f"How many records exist in {columns[0]}?"
    else:
        stat_q = "What is the total record count in this dataset?"

    if len(numeric_cols) >= 2:
        trend_q = f"How does {numeric_cols[0]} relate to {numeric_cols[1]}?"
    elif categorical_cols and numeric_cols:
        trend_q = f"Which {categorical_cols[0]} has the highest {numeric_cols[0]}?"
    elif categorical_cols:
        trend_q = f"What is the distribution of {categorical_cols[0]}?"
    else:
        trend_q = "What patterns or trends exist in this dataset?"

    insight_q = "Summarize this dataset and give recommendations."
    return [stat_q, trend_q, insight_q]


@router.post("/analyze")
def analyze_data(
    payload: DatasetRequest,
    user: AuthenticatedUser = Depends(get_current_user),
):
    df, row = load_user_dataset_df(user.id, payload.file_id)

    try:
        analyzer = IntelligentAnalyzer(df)
        analysis_result = analyzer.analyze()

        columns = df.columns.tolist()
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        categorical_cols = df.select_dtypes(exclude=[np.number]).columns.tolist()

        suggested = GeminiService.generate_suggested_questions(
            dataset_name=row["filename"],
            columns=columns,
            summary_stats=analysis_result.get("numeric_analysis", {}),
            patterns=analysis_result.get("insights", []),
        )
        if not suggested:
            suggested = generate_fallback_questions(columns, numeric_cols, categorical_cols)

        client = get_supabase_admin()
        client.table("dataset_analyses").upsert(
            {
                "dataset_id": payload.file_id,
                "user_id": user.id,
                "analysis": analysis_result,
                "suggested_questions": suggested,
            },
            on_conflict="dataset_id",
        ).execute()

        return {
            "success": True,
            "analysis": analysis_result,
            "suggested_questions": suggested,
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis failed: {str(e)}",
        )


@router.post("/ask")
def ask_question(
    payload: AskRequest,
    user: AuthenticatedUser = Depends(get_current_user),
):
    df, row = load_user_dataset_df(user.id, payload.file_id)
    question = payload.question.strip()

    engine = QuestionEngine(df)
    result = engine.ask(question, filename=row["filename"])
    result["question"] = question

    # Persist both user and assistant messages in Supabase
    client = get_supabase_admin()
    client.table("chat_messages").insert(
        [
            {
                "dataset_id": payload.file_id,
                "user_id": user.id,
                "role": "user",
                "content": question,
            },
            {
                "dataset_id": payload.file_id,
                "user_id": user.id,
                "role": "assistant",
                "content": result.get("answer", ""),
                "confidence": result.get("confidence"),
                "confidence_label": result.get("confidence_label"),
            },
        ]
    ).execute()

    return result


@router.post("/generate-chart")
def generate_chart(
    payload: DatasetRequest,
    user: AuthenticatedUser = Depends(get_current_user),
):
    df, _ = load_user_dataset_df(user.id, payload.file_id)

    try:
        viz = VisualizationEngine(df)
        chart_result = viz.generate_bytes()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e),
        )

    chart_id = str(uuid.uuid4())
    storage_path = f"{user.id}/{payload.file_id}_{chart_id}.png"
    upload_bytes(CHARTS_BUCKET, storage_path, chart_result["image_bytes"], "image/png")

    client = get_supabase_admin()
    try:
        inserted = (
            client.table("dataset_charts")
            .insert(
                {
                    "id": chart_id,
                    "dataset_id": payload.file_id,
                    "user_id": user.id,
                    "chart_type": chart_result["chart_type"],
                    "explanation": chart_result["explanation"],
                    "storage_path": storage_path,
                }
            )
            .execute()
        )
    except Exception as e:
        remove_files(CHARTS_BUCKET, [storage_path])
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to save chart metadata: {str(e)}",
        )

    created_at = (inserted.data or [{}])[0].get("created_at")
    signed_url = create_signed_url(CHARTS_BUCKET, storage_path)

    return {
        "success": True,
        "chart_id": chart_id,
        "chart_type": chart_result["chart_type"],
        "chart_url": signed_url,
        "explanation": chart_result["explanation"],
        "created_at": created_at,
    }


@router.post("/ai-insights")
def get_ai_insights(
    payload: DatasetRequest,
    user: AuthenticatedUser = Depends(get_current_user),
):
    df, row = load_user_dataset_df(user.id, payload.file_id)

    try:
        analyzer = IntelligentAnalyzer(df)
        summary_stats = {
            "general_stats": analyzer._general_stats(),
            "numeric_analysis": analyzer._numeric_analysis(),
        }
        patterns = analyzer._generate_insights()

        try:
            viz = VisualizationEngine(df)
            chart_type, x_col, y_col = viz._recommend_strategy()
            chart_info = {
                "recommended_chart_type": chart_type,
                "x_axis_column": x_col,
                "y_axis_column": y_col,
            }
        except Exception:
            chart_info = {"status": "No chart information available"}

        insights = GeminiService.generate_insights(
            dataset_name=row["filename"],
            columns=df.columns.tolist(),
            summary_stats=summary_stats,
            patterns=patterns,
            chart_info=chart_info,
        )

        record = {
            "dataset_id": payload.file_id,
            "user_id": user.id,
            "executive_summary": str(insights.get("executive_summary", "")),
            "key_findings": insights.get("key_findings") or [],
            "recommendations": insights.get("recommendations") or [],
            "potential_risks": insights.get("potential_risks") or [],
            "plain_english_explanation": str(insights.get("plain_english_explanation", "")),
        }
        client = get_supabase_admin()
        client.table("ai_insights").upsert(record, on_conflict="dataset_id").execute()

        return {
            "success": True,
            "insights": {
                "executive_summary": record["executive_summary"],
                "key_findings": record["key_findings"],
                "recommendations": record["recommendations"],
                "potential_risks": record["potential_risks"],
                "plain_english_explanation": record["plain_english_explanation"],
            },
        }
    except GeminiError as ge:
        return JSONResponse(
            status_code=status.HTTP_502_BAD_GATEWAY,
            content={
                "success": False,
                "message": f"Gemini AI Error ({ge.error_type}): {ge.message}",
            },
        )
    except Exception as e:
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "success": False,
                "message": f"Failed to generate insights: {str(e)}",
            },
        )
