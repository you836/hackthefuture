import os
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from analyzer import AVAILABLE_MODELS, analyze_with_llm_if_configured, get_groq_api_key
from schemas import AnalysisResponse, AnalyzeRequest

# Load .env from both backend/ and project root (if present)
_backend_dir = Path(__file__).resolve().parent
_root_dir = _backend_dir.parent
load_dotenv(_root_dir / ".env")
load_dotenv(_backend_dir / ".env")

app = FastAPI(
    title="BriefReady API",
    description="Evidence-backed project request analysis and brief generation API.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    groq_key = get_groq_api_key()
    openai_key = os.getenv("OPENAI_API_KEY", "").strip()
    gemini_key = os.getenv("GEMINI_API_KEY", "").strip()

    if groq_key:
        provider = f"Groq ({os.getenv('GROQ_MODEL', 'llama-3.3-70b-versatile')})"
    elif openai_key:
        provider = f"OpenAI ({os.getenv('OPENAI_MODEL', 'gpt-4o-mini')})"
    elif gemini_key:
        provider = f"Gemini ({os.getenv('GEMINI_MODEL', 'gemini-2.0-flash')})"
    else:
        provider = "Local Engine"

    return {
        "status": "ok",
        "service": "BriefReady API",
        "llm_configured": bool(groq_key or openai_key or gemini_key),
        "provider": provider,
    }


@app.get("/api/models")
def list_models():
    groq_configured = bool(get_groq_api_key())
    return {
        "groq_configured": groq_configured,
        "default_model": os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
        if groq_configured
        else "local-fallback",
        "models": [m.model_dump() for m in AVAILABLE_MODELS],
    }


@app.post("/api/analyze", response_model=AnalysisResponse)
async def analyze_request(payload: AnalyzeRequest):
    try:
        return await analyze_with_llm_if_configured(
            payload.raw_request, selected_model=payload.model
        )
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail="BriefReady encountered an unexpected error while analyzing the request. Please try again.",
        ) from exc


# Serve built React frontend if present; otherwise return API status on "/" for Render health checks
_frontend_dist = _root_dir / "frontend" / "dist"
if _frontend_dist.is_dir():
    _assets_dir = _frontend_dist / "assets"
    if _assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=str(_assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        candidate = _frontend_dist / full_path
        if full_path and candidate.is_file():
            return FileResponse(str(candidate))
        return FileResponse(str(_frontend_dist / "index.html"))
else:
    @app.api_route("/", methods=["GET", "HEAD"])
    def root_health():
        return {"status": "ok", "service": "BriefReady API"}


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port)
