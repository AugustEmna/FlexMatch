import os
import logging
from typing import Optional

from fastapi import FastAPI, HTTPException, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from bson import ObjectId
from dotenv import load_dotenv

# Import AI models
from models.peak_hours import get_peak_hours
from models.revenue_forecast import forecast_revenue
from models.recommendations import recommend_gyms
from models.capacity_estimation import estimate_capacity
from models.popular_classes import get_popular_classes
from models.chat_assistant import chat_with_assistant, generate_gym_recommendation

load_dotenv()

logger = logging.getLogger("flexmatch.ai")
logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))

INTERNAL_SECRET = os.getenv("AI_INTERNAL_SECRET", "")

app = FastAPI(
    title="FlexMatch AI API",
    description="AI-powered analytics and predictions for FlexMatch gym management",
    version="1.0.0",
)

# --- CORS lockdown -----------------------------------------------------------
# This service is private; only the Node backend should call it. The
# AI_ALLOWED_ORIGINS env var lets you list explicit allowed origins
# (comma-separated) if a browser ever needs to reach it directly.
allowed_origins = [o.strip() for o in os.getenv("AI_ALLOWED_ORIGINS", "").split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins or [],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "x-internal-secret"],
)

# --- Internal-secret middleware ---------------------------------------------
PUBLIC_PATHS = {"/", "/health", "/docs", "/openapi.json", "/redoc"}


@app.middleware("http")
async def require_internal_secret(request: Request, call_next):
    """All /ai/* routes require the shared internal secret header."""
    path = request.url.path
    if path in PUBLIC_PATHS or not path.startswith("/ai"):
        return await call_next(request)
    if not INTERNAL_SECRET:
        # Fail closed if the secret isn't configured.
        return _json(503, {"detail": "AI service is not configured"})
    provided = request.headers.get("x-internal-secret", "")
    if provided != INTERNAL_SECRET:
        return _json(401, {"detail": "Unauthorized"})
    return await call_next(request)


def _json(status: int, payload: dict):
    from fastapi.responses import JSONResponse
    return JSONResponse(status_code=status, content=payload)


# --- Models ------------------------------------------------------------------
class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    client_id: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None


class ChatResponse(BaseModel):
    response: str
    action: Optional[dict] = None


# --- Routes ------------------------------------------------------------------
@app.get("/")
async def root():
    return {"message": "FlexMatch AI API is running", "version": "1.0.0"}


@app.get("/health")
async def health_check():
    return {"status": "ok"}


def _validate_oid(value: str, label: str) -> ObjectId:
    if not ObjectId.is_valid(value):
        raise HTTPException(status_code=400, detail=f"Invalid {label} format")
    return ObjectId(value)


@app.get("/ai/peak-hours/{gym_id}")
async def get_gym_peak_hours(gym_id: str):
    gym_oid = _validate_oid(gym_id, "gym ID")
    try:
        result = get_peak_hours(gym_oid)
    except Exception as exc:
        logger.exception("peak_hours failed")
        raise HTTPException(status_code=500, detail="AI computation failed") from exc
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result


@app.get("/ai/revenue-forecast/{gym_id}")
async def get_revenue_forecast(gym_id: str, periods: int = 30):
    gym_oid = _validate_oid(gym_id, "gym ID")
    periods = max(1, min(periods, 365))
    try:
        result = forecast_revenue(gym_oid, periods)
    except Exception as exc:
        logger.exception("revenue_forecast failed")
        raise HTTPException(status_code=500, detail="AI computation failed") from exc
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result


@app.get("/ai/recommendations/{client_id}")
async def get_gym_recommendations(client_id: str, top_n: int = 5):
    client_oid = _validate_oid(client_id, "client ID")
    top_n = max(1, min(top_n, 50))
    try:
        result = recommend_gyms(client_oid, top_n)
    except Exception as exc:
        logger.exception("recommendations failed")
        raise HTTPException(status_code=500, detail="AI computation failed") from exc
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result


@app.get("/ai/capacity/{gym_id}")
async def get_gym_capacity(gym_id: str):
    gym_oid = _validate_oid(gym_id, "gym ID")
    try:
        result = estimate_capacity(gym_oid)
    except Exception as exc:
        logger.exception("capacity failed")
        raise HTTPException(status_code=500, detail="AI computation failed") from exc
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result


@app.get("/ai/popular-classes/{gym_id}")
async def get_gym_popular_classes(gym_id: str):
    gym_oid = _validate_oid(gym_id, "gym ID")
    try:
        result = get_popular_classes(gym_oid)
    except Exception as exc:
        logger.exception("popular_classes failed")
        raise HTTPException(status_code=500, detail="AI computation failed") from exc
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result


@app.get("/ai/gym-recommendation/{gym_id}")
async def get_gym_recommendation(gym_id: str, lang: str = "en"):
    # Note: we don't strictly need to validate as OID if the model handles it, 
    # but it's good practice for the AI service.
    try:
        result = generate_gym_recommendation(gym_id, lang)
    except Exception as exc:
        logger.exception("gym_recommendation failed")
        raise HTTPException(status_code=500, detail="AI recommendation failed") from exc
    return result


@app.post("/ai/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    msg = (request.message or "").strip()
    if not msg:
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    try:
        result = chat_with_assistant(msg, request.client_id, request.latitude, request.longitude)
    except Exception as exc:
        logger.exception("chat handler failed")
        raise HTTPException(status_code=500, detail="Chat is temporarily unavailable") from exc
    return ChatResponse(**result)


if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("AI_PORT", "8000"))
    uvicorn.run("main:app", host="0.0.0.0", port=port, log_level="info")
