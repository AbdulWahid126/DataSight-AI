from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.routers import analysis, datasets, history, settings as settings_router

cfg = get_settings()

app = FastAPI(
    title="DataSight AI API",
    version="2.0.0",
    description="FastAPI + Supabase + Gemini backend for DataSight AI.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=cfg.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health", tags=["system"])
def health_check():
    current_cfg = get_settings()
    return {
        "status": "ok",
        "service": "datasight-ai-fastapi",
        "version": "2.0.0",
        "supabase_configured": current_cfg.supabase_configured,
        "gemini_configured": bool(current_cfg.gemini_api_key),
    }


app.include_router(datasets.router)
app.include_router(analysis.router)
app.include_router(history.router)
app.include_router(settings_router.router)
