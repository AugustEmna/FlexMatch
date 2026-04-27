import os
import re
import json
import logging
import random
from datetime import datetime
from typing import Optional

from bson import ObjectId
from dotenv import load_dotenv
from pymongo import MongoClient

try:
    from groq import Groq
except ImportError:  # Groq is optional
    Groq = None

load_dotenv()

logger = logging.getLogger(__name__)
logging.basicConfig(level=os.getenv("LOG_LEVEL", "INFO"))

MONGO_URI = os.getenv("MONGO_URI", "")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

# Module-level pooled Mongo client (creates one connection pool per process).
_mongo_client: Optional[MongoClient] = None


def _get_db():
    """Return a Database handle, or None if Mongo isn't configured."""
    global _mongo_client
    if not MONGO_URI:
        return None
    if _mongo_client is None:
        try:
            _mongo_client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=3000)
        except Exception as exc:
            logger.warning("Mongo client init failed: %s", exc)
            return None
    try:
        return _mongo_client.get_default_database()
    except Exception as exc:
        logger.warning("Mongo get_default_database failed: %s", exc)
        return None


def _to_object_id(value):
    """Safely coerce a string into an ObjectId, returning None on failure."""
    if value is None:
        return None
    if isinstance(value, ObjectId):
        return value
    try:
        return ObjectId(str(value))
    except Exception:
        return None


# Initialize Groq client lazily; remains None when key/library missing.
groq_client = None
if GROQ_API_KEY and Groq is not None:
    try:
        groq_client = Groq(api_key=GROQ_API_KEY)
    except Exception as exc:
        logger.warning("Groq client init failed: %s", exc)


class ChatAssistant:
    def __init__(self):
        # All handlers share a uniform (message, client_id) signature.
        self.intents = {
            "greeting": self.handle_greeting,
            "find_gym": self.handle_find_gym,
            "book_class": self.handle_book_class,
            "cancel_booking": self.handle_cancel_booking,
            "payment": self.handle_payment,
            "opening_hours": self.handle_opening_hours,
            "popular_classes": self.handle_popular_classes,
            "best_hours": self.handle_best_hours,
            "recommendations": self.handle_recommendations,
            "membership": self.handle_membership,
            "fitness_goals": self.handle_fitness_goals,
            "help": self.handle_help,
        }

        self.greeting_responses = [
            "Welcome to FlexMatch! I'm here to help you find the perfect gym and manage your fitness journey. What can I do for you?",
            "Hey there! Ready to find your ideal gym or manage your bookings? I'm all ears!",
            "Hello! I'm your fitness companion. Looking for gyms, booking classes, or need some guidance?",
            "Welcome to FlexMatch! Let me help you with gym recommendations, bookings, or fitness insights!",
        ]

    # ============== MongoDB Data Fetching Methods ==============

    def fetch_user_data(self, client_id):
        db = _get_db()
        if db is None or not client_id:
            return None
        oid = _to_object_id(client_id)
        if oid is None:
            return None
        try:
            user = db.users.find_one({"_id": oid})
            if not user:
                return None
            bookings_count = db.bookings.count_documents({
                "clientId": oid,
                "status": {"$in": ["CONFIRMED", "PENDING"]},
            })
            goals = user.get("fitnessGoals", [])
            if isinstance(goals, str):
                goals = [goals]
            return {
                "name": f"{user.get('firstName', '')} {user.get('lastName', '')}".strip(),
                "email": user.get("email"),
                "fitnessGoals": goals or [],
                "bookings_count": bookings_count,
                "location": (user.get("location") or {}).get("city", ""),
            }
        except Exception as exc:
            logger.warning("fetch_user_data failed: %s", exc)
            return None

    def fetch_gyms_data(self):
        db = _get_db()
        if db is None:
            return []
        try:
            gyms = list(db.gyms.find(
                {"isActive": True},
                {"name": 1, "location": 1, "rating": 1, "address": 1, "_id": 1},
            ).limit(15))
            results = []
            for gym in gyms:
                services = list(db.services.find(
                    {"gymId": gym["_id"], "isActive": True},
                    {"name": 1, "type": 1, "price": 1},
                ).limit(5))
                results.append({
                    "name": gym.get("name"),
                    "city": (gym.get("address") or {}).get("city"),
                    "rating": gym.get("rating", "N/A"),
                    "services": [s.get("name") for s in services],
                })
            return results
        except Exception as exc:
            logger.warning("fetch_gyms_data failed: %s", exc)
            return []

    def fetch_services_data(self):
        db = _get_db()
        if db is None:
            return []
        try:
            pipeline = [
                {"$group": {"_id": "$serviceId", "count": {"$sum": 1}}},
                {"$sort": {"count": -1}},
                {"$limit": 10},
            ]
            popular = list(db.bookings.aggregate(pipeline))
            ids = [s["_id"] for s in popular]
            services = list(db.services.find({"_id": {"$in": ids}}, {"name": 1, "type": 1, "price": 1}))
            return [{"name": s.get("name"), "type": s.get("type"), "price": s.get("price")} for s in services]
        except Exception as exc:
            logger.warning("fetch_services_data failed: %s", exc)
            return []

    # ============== Helpers ==============

    def detect_language(self, message):
        if not message:
            return "en"
        if re.search(r"[\u0600-\u06FF]", message):
            return "ar"
        if re.search(r"[àâäæçéèêëïîôùûüœÀÂÄÆÇÉÈÊËÏÎÔÙÛÜŒ]", message):
            return "fr"
        return "en"

    def call_groq_api(self, system_prompt, user_message):
        if not groq_client:
            return None
        try:
            response = groq_client.chat.completions.create(
                model="llama-3.1-8b-instant",
                max_tokens=512,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_message},
                ],
            )
            return response.choices[0].message.content if response.choices else None
        except Exception as exc:
            logger.warning("Groq API error: %s", exc)
            return None

    def build_system_prompt(self, language="en", user_data=None, gyms_data=None, services_data=None):
        lang_prompts = {
            "ar": {
                "role": "أنت مساعد ذكي في منصة FlexMatch لحجز صالات الرياضة التونسية",
                "context": "أنت تساعد المستخدمين في العثور على صالات رياضية مثالية وإدارة حجوزاتهم",
            },
            "fr": {
                "role": "Vous êtes un assistant IA pour FlexMatch, une plateforme tunisienne de réservation de salles de sport.",
                "context": "Aidez les utilisateurs à trouver les meilleures salles et à gérer leurs réservations.",
            },
            "en": {
                "role": "You are FlexMatch AI, an intelligent fitness assistant for a Tunisian gym booking platform.",
                "context": "Help users find their ideal gyms, manage bookings, and achieve their fitness goals.",
            },
        }
        prompt_lang = lang_prompts.get(language, lang_prompts["en"])
        prompt = f"{prompt_lang['role']}\n\n{prompt_lang['context']}\n\n**Available Gyms ({len(gyms_data) if gyms_data else 0}):**"
        if gyms_data:
            for gym in gyms_data[:10]:
                services_list = ", ".join(gym.get("services", [])[:3])
                prompt += f"\n- {gym.get('name')} ({gym.get('city')}): Rating {gym.get('rating')}/5, Classes: {services_list}"
        prompt += "\n\n**Membership Plans:**\n- Bronze: 25 DT/month\n- Silver: 45 DT/month\n- Gold: 70 DT/month"
        if user_data:
            prompt += (
                f"\n\n**User:** {user_data.get('name')}, "
                f"Bookings: {user_data.get('bookings_count')}, "
                f"Goals: {', '.join(user_data.get('fitnessGoals', []))}"
            )
        prompt += "\n\n**Guidelines:** Be concise (max 100 words), friendly, use real gym data above, respond in same language as user."
        return prompt

    # ============== Fallback Intent Handlers (uniform signature) ==============

    def classify_intent(self, message: str):
        m = (message or "").lower().strip()
        if re.search(r"\b(cancel|delete|remove|unbook|refund)\b", m): return "cancel_booking"
        if re.search(r"\b(price|cost|how much|payment|pay|membership fee)\b", m):
            return "membership" if "membership" in m or "plan" in m else "payment"
        if re.search(r"\b(goal|build muscle|lose weight|get fit|strength|cardio)\b", m): return "fitness_goals"
        if re.search(r"\b(recommend|suggest|best gym|for me)\b", m): return "recommendations"
        if re.search(r"\b(find|search|where|near|show me)\b.*\b(gym|gyms)\b", m): return "find_gym"
        if re.search(r"\b(book|register|sign up|reserve|schedule)\b", m): return "book_class"
        if re.search(r"\b(best time|peak hours|busy|quiet)\b", m): return "best_hours"
        if re.search(r"\b(popular|trending|best classes|most booked)\b", m): return "popular_classes"
        if re.search(r"\b(open|closed|hours|timing|working hours)\b", m): return "opening_hours"
        if re.search(r"\b(help|support|how do|what can)\b", m): return "help"
        if re.search(r"\b(hello|hi|hey|greetings|thanks|thank you)\b", m): return "greeting"
        return "greeting"

    def handle_greeting(self, message=None, client_id=None):
        return {"response": random.choice(self.greeting_responses), "action": None}

    def handle_help(self, message=None, client_id=None):
        return {"response": "I can help with: 🏋️ Find gyms • 📅 Book classes • 💪 Fitness goals • 💳 Membership plans • ⏰ Peak hours • 🎯 Recommendations\n\nJust ask!", "action": None}

    def handle_fitness_goals(self, message=None, client_id=None):
        return {"response": "For Muscle Building: free weights & CrossFit\nFor Weight Loss: HIIT + Spinning\nFor Flexibility: Yoga & Pilates\nFor General Fitness: diversified gym\n\nWant specific gym recommendations?", "action": None}

    def handle_membership(self, message=None, client_id=None):
        return {"response": "FlexMatch Plans:\n• Bronze: 25 DT/month — 5 gyms\n• Silver: 45 DT/month — 15+ gyms + AI recommendations\n• Gold: 70 DT/month — All gyms + VIP booking\n\n7-day free trial included!", "action": None}

    def handle_find_gym(self, message=None, client_id=None):
        return {"response": "Let me search our gym network for you!", "action": {"type": "redirect", "url": "/gyms"}}

    def handle_book_class(self, message=None, client_id=None):
        if not client_id:
            return {"response": "Please log in first to book a class.", "action": {"type": "redirect", "url": "/login"}}
        return {"response": "Let's find you the perfect class!", "action": {"type": "redirect", "url": "/gyms"}}

    def handle_cancel_booking(self, message=None, client_id=None):
        if not client_id:
            return {"response": "Please log in to manage your bookings.", "action": {"type": "redirect", "url": "/login"}}
        return {"response": "Go to your dashboard to view and cancel bookings.", "action": {"type": "redirect", "url": "/client/dashboard"}}

    def handle_payment(self, message=None, client_id=None):
        return {"response": "We accept: Bank Transfer, PayPal, Credit Card, Cash\nAll prices in DT. Sessions: 15-45 DT. Membership from 25 DT/month.", "action": None}

    def handle_opening_hours(self, message=None, client_id=None):
        return {"response": "Most gyms:\n• Mon-Fri: 6AM-10PM\n• Saturday: 7AM-9PM\n• Sunday: 8AM-6PM", "action": None}

    def handle_popular_classes(self, message=None, client_id=None):
        return {"response": "Trending: 1. HIIT Training 2. Yoga Flow 3. CrossFit 4. Spinning 5. Zumba 6. Boxing", "action": None}

    def handle_best_hours(self, message=None, client_id=None):
        return {"response": "Peak hours: Mon-Fri 7-9AM & 5-8PM\nQuiet hours: 10AM-4PM weekdays, early morning 5-7AM", "action": None}

    def handle_recommendations(self, message=None, client_id=None):
        if not client_id:
            return {"response": "Log in to get personalized gym recommendations!", "action": {"type": "redirect", "url": "/login"}}
        return {"response": "Based on your profile, here are gyms matching your goals!", "action": {"type": "api_call", "endpoint": f"/api/ai/recommendations/{client_id}"}}

    # ============== Main Process Method ==============

    def process_message(self, message: str, client_id: str = None):
        if not message or not message.strip():
            return {"response": "I didn't catch that. Ask me about gyms, bookings, fitness, or membership!", "action": None}

        language = self.detect_language(message)
        user_data = self.fetch_user_data(client_id)
        gyms_data = self.fetch_gyms_data()
        services_data = self.fetch_services_data()
        system_prompt = self.build_system_prompt(language, user_data, gyms_data, services_data)

        groq_response = self.call_groq_api(system_prompt, message)
        if groq_response:
            return {"response": groq_response, "action": None}

        intent = self.classify_intent(message)
        handler = self.intents.get(intent, self.handle_greeting)
        return handler(message, client_id)


def chat_with_assistant(message: str, client_id: str = None):
    """Main entry point for FastAPI"""
    return ChatAssistant().process_message(message, client_id)


if __name__ == "__main__":
    a = ChatAssistant()
    for msg in ["Hello!", "Find me a gym in Tunis", "What are membership plans?"]:
        print(msg, "→", a.process_message(msg))
