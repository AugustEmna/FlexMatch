from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from bson import ObjectId
import os
from dotenv import load_dotenv
from typing import Optional
# Import AI models
from models.peak_hours import get_peak_hours
try:
    from models.revenue_forecast import forecast_revenue
    REVENUE_FORECAST_AVAILABLE = True
except ImportError:
    REVENUE_FORECAST_AVAILABLE = False
    def forecast_revenue(gym_id, periods=30):
        return {"error": "Revenue forecast not available - prophet library not installed"}

from models.recommendations import recommend_gyms
from models.capacity_estimation import estimate_capacity
from models.popular_classes import get_popular_classes
from models.chat_assistant import chat_with_assistant

load_dotenv()

app = FastAPI(
    title="FlexMatch AI API",
    description="AI-powered analytics and predictions for FlexMatch gym management",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://localhost:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request/Response models
class ChatRequest(BaseModel):
    message: str
    client_id: str = None

class ChatResponse(BaseModel):
    response: str
    action: Optional[dict] = None

# Routes

@app.get("/")
async def root():
    """API health check"""
    return {
        "message": "FlexMatch AI API is running",
        "version": "1.0.0",
        "endpoints": [
            "GET /ai/peak-hours/{gym_id}",
            "GET /ai/revenue-forecast/{gym_id}?periods=30",
            "GET /ai/recommendations/{client_id}?top_n=5",
            "GET /ai/capacity/{gym_id}",
            "GET /ai/popular-classes/{gym_id}",
            "POST /ai/chat",
        ]
    }

@app.get("/ai/peak-hours/{gym_id}")
async def get_gym_peak_hours(gym_id: str):
    """Get peak and off-peak hours for a gym"""
    try:
        # Validate ObjectId format
        if not ObjectId.is_valid(gym_id):
            raise HTTPException(status_code=400, detail="Invalid gym ID format")

        gym_oid = ObjectId(gym_id)
        result = get_peak_hours(gym_oid)

        if "error" in result:
            raise HTTPException(status_code=404, detail=result["error"])

        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/ai/revenue-forecast/{gym_id}")
async def get_revenue_forecast(gym_id: str, periods: int = 30):
    """Get revenue forecast for next N days"""
    try:
        if not ObjectId.is_valid(gym_id):
            raise HTTPException(status_code=400, detail="Invalid gym ID format")

        gym_oid = ObjectId(gym_id)
        result = forecast_revenue(gym_oid, periods)

        if "error" in result:
            raise HTTPException(status_code=404, detail=result["error"])

        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/ai/recommendations/{client_id}")
async def get_gym_recommendations(client_id: str, top_n: int = 5):
    """Get personalized gym recommendations for a client"""
    try:
        if not ObjectId.is_valid(client_id):
            raise HTTPException(status_code=400, detail="Invalid client ID format")

        client_oid = ObjectId(client_id)
        result = recommend_gyms(client_oid, top_n)

        if "error" in result:
            raise HTTPException(status_code=404, detail=result["error"])

        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/ai/capacity/{gym_id}")
async def get_gym_capacity(gym_id: str):
    """Get current and predicted gym capacity/occupancy"""
    try:
        if not ObjectId.is_valid(gym_id):
            raise HTTPException(status_code=400, detail="Invalid gym ID format")

        gym_oid = ObjectId(gym_id)
        result = estimate_capacity(gym_oid)

        if "error" in result:
            raise HTTPException(status_code=404, detail=result["error"])

        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/ai/popular-classes/{gym_id}")
async def get_gym_popular_classes(gym_id: str):
    """Get most popular classes for a gym"""
    try:
        if not ObjectId.is_valid(gym_id):
            raise HTTPException(status_code=400, detail="Invalid gym ID format")

        gym_oid = ObjectId(gym_id)
        result = get_popular_classes(gym_oid)

        if "error" in result:
            raise HTTPException(status_code=404, detail=result["error"])

        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Chat with FlexMatch AI assistant"""
    try:
        if not request.message or not request.message.strip():
            raise HTTPException(status_code=400, detail="Message cannot be empty")

        print(f"🤖 Chat request received: message='{request.message}', client_id={request.client_id}")

        result = chat_with_assistant(request.message, request.client_id)

        print(f"✅ Chat result: {result}")

        return ChatResponse(**result)
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Chat error: {type(e).__name__}: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
