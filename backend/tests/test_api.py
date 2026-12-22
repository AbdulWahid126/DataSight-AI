import os
import pandas as pd
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services.ai_service import GeminiService, MissingAPIKeyError
from app.services.analysis_engine import IntelligentAnalyzer
from app.services.data_analysis import build_summary_and_preview, parse_csv_bytes
from app.services.question_engine import QuestionEngine
from app.services.visualization_engine import VisualizationEngine

client = TestClient(app)


@pytest.fixture
def sample_df():
    return pd.DataFrame(
        {
            "Product": ["Laptop", "Phone", "Desk"],
            "Category": ["Electronics", "Electronics", "Furniture"],
            "Sales": [1000.0, 500.0, 300.0],
            "Profit": [200.0, 100.0, 50.0],
            "Date": pd.to_datetime(["2024-01-01", "2024-01-02", "2024-01-03"]),
        }
    )


def test_health_endpoint():
    res = client.get("/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["service"] == "datasight-ai-fastapi"


def test_protected_routes_require_auth():
    assert client.get("/api/datasets").status_code == 401
    assert client.get("/api/history").status_code == 401
    assert client.get("/api/settings").status_code == 401
    assert client.post("/api/load-sample").status_code == 401
    assert client.post("/api/analyze", json={"file_id": "abc"}).status_code == 401


def test_rule_classifier(sample_df):
    engine = QuestionEngine(sample_df)
    assert engine.classify("average sales") == "RULE_ENGINE"
    assert engine.classify("median profit") == "RULE_ENGINE"
    assert engine.classify("standard deviation of sales") == "RULE_ENGINE"
    assert engine.classify("dataset shape") == "RULE_ENGINE"
    assert engine.classify("why are laptop sales high?") == "GEMINI"
    assert engine.classify("explain the profit patterns") == "GEMINI"
    assert engine.classify("give recommendations for product categories") == "GEMINI"


def test_rule_execution(sample_df):
    engine = QuestionEngine(sample_df)
    res = engine.ask("median sales")
    assert res["success"] is True
    assert "500" in res["answer"]

    res = engine.ask("standard deviation of profit")
    assert res["success"] is True
    assert "76.38" in res["answer"]

    res = engine.ask("what is the shape of dataset")
    assert res["success"] is True
    assert "3 rows" in res["answer"]


def test_csv_date_auto_parsing():
    csv_bytes = b"Date,Sales\n2024-01-01,100\n2024-01-02,200\n2024-01-03,300\n"
    ok, df = parse_csv_bytes(csv_bytes)
    assert ok is True
    assert pd.api.types.is_datetime64_any_dtype(df["Date"])
    summary, preview = build_summary_and_preview(df)
    assert summary["total_rows"] == 3
    assert preview[0]["Date"] == "2024-01-01"


def test_analyzer_and_visualization_bytes(sample_df):
    analysis = IntelligentAnalyzer(sample_df).analyze()
    assert "numeric_analysis" in analysis
    assert "date_analysis" in analysis
    assert "Date" in analysis["date_analysis"]

    chart = VisualizationEngine(sample_df).generate_bytes()
    assert chart["chart_type"] == "Line Chart"
    assert chart["image_bytes"].startswith(b"\x89PNG")


def test_gemini_missing_api_key():
    original_key = os.environ.get("GEMINI_API_KEY")
    os.environ.pop("GEMINI_API_KEY", None)
    try:
        with pytest.raises(MissingAPIKeyError):
            GeminiService.generate_qa_response("concept?", "test.csv", [], {}, [], {})
    finally:
        if original_key is not None:
            os.environ["GEMINI_API_KEY"] = original_key
