import os
import re
import csv
import json
import logging
import random
from datetime import datetime
from typing import Optional
from pathlib import Path

import httpx
from bson import ObjectId
from dotenv import load_dotenv
from pymongo import MongoClient

load_dotenv()

logger = logging.getLogger(__name__)

MONGO_URI = os.getenv("MONGO_URI", "")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"

# Ordered list of free models to try — first available wins
_FREE_MODELS = [
    "meta-llama/llama-3.1-8b-instruct:free",
    "google/gemma-2-9b-it:free",
    "mistralai/mistral-7b-instruct:free",
]
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", _FREE_MODELS[0])

# ---------------------------------------------------------------------------
# CSV Gym Knowledge Base
# ---------------------------------------------------------------------------

_CSV_PATH = Path(__file__).parent.parent / "data" / "gyms_live.csv"
_gym_knowledge_base: list[dict] = []


def _load_gym_csv() -> list[dict]:
    """Load and parse the live gyms CSV into a clean list of dicts."""
    gyms = []
    if not _CSV_PATH.exists():
        logger.warning("Gym CSV not found at %s", _CSV_PATH)
        return gyms
    try:
        with open(_CSV_PATH, newline="", encoding="utf-8-sig") as f:
            reader = csv.DictReader(f)
            for row in reader:
                name = row.get("name_primary", "").strip()
                if not name or name.lower() == "résultats":
                    continue

                # Build hours summary
                days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
                hours_parts = []
                for d in days:
                    h = row.get(f"hours_{d}", "").strip()
                    if h:
                        hours_parts.append(f"{d[:3].capitalize()}: {h}")
                hours_str = ", ".join(hours_parts) if hours_parts else "Hours not listed"

                # Amenities
                amenity_map = {
                    "amenities_parking": "Parking",
                    "amenities_wifi": "WiFi",
                    "amenities_ac": "AC",
                    "amenities_pool": "Pool",
                    "amenities_sauna": "Sauna",
                    "amenities_female_only": "Female-only section",
                    "amenities_personal_training": "Personal Training",
                    "amenities_group_classes": "Group Classes",
                }
                amenities = [label for key, label in amenity_map.items() if row.get(key, "").strip().lower() == "true"]

                gyms.append({
                    "name": name,
                    "city": row.get("city", "").strip(),
                    "governorate": row.get("governorate", "").strip(),
                    "street": row.get("street", "").strip(),
                    "lat": row.get("lat", ""),
                    "lng": row.get("lng", ""),
                    "phone": row.get("phone_primary", "").strip(),
                    "website": row.get("website", "").strip(),
                    "google_score": row.get("google_score", "").strip(),
                    "google_count": row.get("google_count", "").strip(),
                    "types": row.get("types", "gym").strip(),
                    "hours": hours_str,
                    "is_24_hours": row.get("is_24_hours", "False").strip().lower() == "true",
                    "price_tier": row.get("price_tier", "").strip(),
                    "amenities": amenities,
                    "maps_url": row.get("google_maps_url", "").strip(),
                })
    except Exception as exc:
        logger.error("Failed to load gym CSV: %s", exc)
    return gyms


_gym_knowledge_base = _load_gym_csv()
logger.info("Loaded %d gyms from CSV knowledge base", len(_gym_knowledge_base))


def _build_gym_kb_text(city_filter: str = None, limit: int = 20) -> str:
    """Render a compact text block of gyms for the system prompt."""
    gyms = _gym_knowledge_base
    if city_filter:
        city_lower = city_filter.lower()
        filtered = [g for g in gyms if city_lower in g["city"].lower() or city_lower in g["governorate"].lower()]
        gyms = filtered if filtered else gyms

    gyms = gyms[:limit]
    lines = []
    for g in gyms:
        rating = f"⭐{g['google_score']}/5 ({g['google_count']} reviews)" if g["google_score"] else "No rating"
        amenities = ", ".join(g["amenities"]) if g["amenities"] else "Standard facilities"
        hours = "Open 24h" if g["is_24_hours"] else g["hours"]
        phone = g["phone"] if g["phone"] else "N/A"
        line = (
            f"• {g['name']} | {g['city']}, {g['governorate']}"
            f" | {rating} | {hours}"
            f" | Amenities: {amenities}"
            f" | Phone: {phone}"
        )
        if g["website"]:
            line += f" | {g['website']}"
        lines.append(line)
    return "\n".join(lines)


# ---------------------------------------------------------------------------
# MongoDB
# ---------------------------------------------------------------------------

_mongo_client: Optional[MongoClient] = None


def _get_db():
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
    if value is None:
        return None
    if isinstance(value, ObjectId):
        return value
    try:
        return ObjectId(str(value))
    except Exception:
        return None


# ---------------------------------------------------------------------------
# OpenRouter API Client
# ---------------------------------------------------------------------------

def call_openrouter(system_prompt: str, user_message: str, max_tokens: int = 600) -> Optional[str]:
    """Call OpenRouter, trying each model in _FREE_MODELS until one succeeds."""
    if not OPENROUTER_API_KEY:
        logger.warning("OPENROUTER_API_KEY not set — AI responses disabled")
        return None

    models_to_try = [OPENROUTER_MODEL] + [m for m in _FREE_MODELS if m != OPENROUTER_MODEL]

    for model in models_to_try:
        try:
            with httpx.Client(timeout=30.0) as client:
                response = client.post(
                    f"{OPENROUTER_BASE_URL}/chat/completions",
                    headers={
                        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                        "Content-Type": "application/json",
                        "HTTP-Referer": "https://flexmatch.tn",
                        "X-Title": "FlexMatch AI Assistant",
                    },
                    json={
                        "model": model,
                        "max_tokens": max_tokens,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_message},
                        ],
                    },
                )
                response.raise_for_status()
                data = response.json()
                choices = data.get("choices", [])
                if choices:
                    content = choices[0].get("message", {}).get("content", "").strip()
                    if content:
                        if model != OPENROUTER_MODEL:
                            logger.info("Used fallback model: %s", model)
                        return content
                logger.warning("OpenRouter model %s returned no choices: %s", model, data)
        except httpx.HTTPStatusError as exc:
            logger.warning("OpenRouter model %s HTTP %s — trying next", model, exc.response.status_code)
        except Exception as exc:
            logger.warning("OpenRouter model %s failed: %s — trying next", model, exc)

    logger.error("All OpenRouter models failed")
    return None


# ---------------------------------------------------------------------------
# Chat Assistant
# ---------------------------------------------------------------------------

class ChatAssistant:

    def __init__(self):
        self.intents = {
            "greeting":        self.handle_greeting,
            "find_gym":        self.handle_find_gym,
            "book_class":      self.handle_book_class,
            "cancel_booking":  self.handle_cancel_booking,
            "payment":         self.handle_payment,
            "opening_hours":   self.handle_opening_hours,
            "popular_classes": self.handle_popular_classes,
            "best_hours":      self.handle_best_hours,
            "recommendations": self.handle_recommendations,
            "membership":      self.handle_membership,
            "fitness_goals":   self.handle_fitness_goals,
            "help":            self.handle_help,
            "gym_rec":         self.handle_gym_specific_recommendation,
        }

    # -----------------------------------------------------------------------
    # MongoDB helpers
    # -----------------------------------------------------------------------

    def fetch_user_data(self, client_id: str) -> Optional[dict]:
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

    def fetch_platform_gyms(self) -> list[dict]:
        """Gyms registered on the platform (from MongoDB)."""
        db = _get_db()
        if db is None:
            return []
        try:
            gyms = list(db.gyms.find(
                {"isActive": True},
                {"name": 1, "location": 1, "rating": 1, "address": 1},
            ).limit(10))
            return [
                {
                    "name": g.get("name"),
                    "city": (g.get("address") or {}).get("city"),
                    "rating": g.get("rating", "N/A"),
                }
                for g in gyms
            ]
        except Exception as exc:
            logger.warning("fetch_platform_gyms failed: %s", exc)
            return []

    # -----------------------------------------------------------------------
    # Language detection
    # -----------------------------------------------------------------------

    def detect_language(self, message: str) -> str:
        if not message:
            return "en"
        if re.search(r"[\u0600-\u06FF]", message):
            return "ar"
        if re.search(r"[àâäæçéèêëïîôùûüœÀÂÄÆÇÉÈÊËÏÎÔÙÛÜŒ]", message):
            return "fr"
        return "en"

    def _detect_city(self, message: str) -> Optional[str]:
        """Try to extract a Tunisian city name from the user's message."""
        cities = list({g["city"] for g in _gym_knowledge_base if g["city"]})
        msg_lower = message.lower()
        for city in cities:
            if city.lower() in msg_lower:
                return city
        return None

    # -----------------------------------------------------------------------
    # System prompt builder
    # -----------------------------------------------------------------------

    def build_system_prompt(
        self,
        language: str = "en",
        user_data: Optional[dict] = None,
        platform_gyms: Optional[list] = None,
        city_filter: Optional[str] = None,
    ) -> str:
        today = datetime.now().strftime("%A, %B %d %Y")
        gym_kb = _build_gym_kb_text(city_filter=city_filter, limit=25)
        total_gyms = len(_gym_knowledge_base)

        lang_role = {
            "ar": "أنت FlexMatch AI، مساعد لياقة ذكي لمنصة حجز صالات الرياضة التونسية.",
            "fr": "Vous êtes FlexMatch AI, un assistant fitness intelligent pour la plateforme tunisienne de réservation de salles de sport.",
            "en": "You are FlexMatch AI, an intelligent fitness assistant for the FlexMatch Tunisian gym booking platform.",
        }.get(language, "You are FlexMatch AI, an intelligent fitness assistant for the FlexMatch Tunisian gym booking platform.")

        prompt = f"""{lang_role}

Today is {today}. You have real-time knowledge of {total_gyms} gyms across Tunisia from our live database.

=== LIVE GYM DATABASE ({total_gyms} gyms) ===
{gym_kb}

=== FLEXMATCH MEMBERSHIP PLANS ===
• Bronze: 25 DT/month — Access to 5 gyms
• Silver: 45 DT/month — Access to 15+ gyms + AI recommendations
• Gold: 70 DT/month — Access to all gyms + VIP priority booking + personal coaching
• 7-day free trial available for all plans

=== PAYMENT METHODS ===
Bank transfer, Credit/Debit card, Cash at gym, Mobile payment (Flouci)

=== GENERAL TUNISIAN GYM HOURS ===
Mon–Fri: 6:00 AM – 10:00 PM | Saturday: 7:00 AM – 9:00 PM | Sunday: 8:00 AM – 6:00 PM
(Specific gym hours are listed above in the database)

=== PEAK HOURS ===
Busy: Mon–Fri 7–9 AM and 5–8 PM | Quiet: 10 AM–4 PM weekdays, early morning 5–7 AM
"""

        if platform_gyms:
            prompt += "\n=== GYMS REGISTERED ON FLEXMATCH PLATFORM ===\n"
            for g in platform_gyms:
                prompt += f"• {g['name']} ({g['city']}) — Rating: {g['rating']}/5\n"

        if user_data:
            prompt += f"""
=== CURRENT USER ===
Name: {user_data.get('name', 'Guest')}
Active bookings: {user_data.get('bookings_count', 0)}
Fitness goals: {', '.join(user_data.get('fitnessGoals', [])) or 'Not set'}
Location: {user_data.get('location', 'Unknown')}
"""

        prompt += """
=== RESPONSE GUIDELINES ===
- Be concise (max 120 words), warm, and helpful.
- Always use REAL gym data from the database above when answering gym-related questions.
- If the user asks for gyms "near them" and you don't have their coordinates, ask for their location politely.
- Include phone numbers and websites when recommending specific gyms.
- Respond in the SAME language as the user (Arabic/French/English).
- If suggesting a gym, always mention its rating and key amenities.
- For bookings and cancellations, guide users to the FlexMatch platform.
- Never invent gym names, prices, or hours that are not in the database.
- When listing gyms, format clearly with bullet points.
"""
        return prompt

    # -----------------------------------------------------------------------
    # Fallback intent handlers
    # -----------------------------------------------------------------------

    def classify_intent(self, message: str) -> str:
        m = (message or "").lower().strip()
        if re.search(r"\b(cancel|delete|remove|unbook|refund|annul)\b", m):
            return "cancel_booking"
        if re.search(r"\b(price|cost|how much|payment|pay|membership fee|tarif|prix|abonnement)\b", m):
            return "membership" if re.search(r"\b(membership|plan|abonnement)\b", m) else "payment"
        if re.search(r"\b(goal|build muscle|lose weight|get fit|strength|cardio|objectif|muscl)\b", m):
            return "fitness_goals"
        if re.search(r"\b(recommend|suggest|best gym|for me|recommand|conseill)\b", m):
            return "recommendations"
        # Handle plural "gyms" / "salles" and various phrasings
        if re.search(r"\b(find|search|where|near|show|cherch|trouv|près|look|liste|list|affich|donner|donne)\b", m) and re.search(r"\bgyms?\b|\bsalles?\b|\bsports?\b|\bfitness\b|\bclub\b", m):
            return "find_gym"
        if re.search(r"\bgyms?\b|\bsalles?\b|\bfitness\b|\bclub\b", m):
            return "find_gym"
        if re.search(r"\b(book|register|sign up|reserve|schedule|réserv|inscri)\b", m):
            return "book_class"
        if re.search(r"\b(best time|peak hours|busy|quiet|heure|affluence)\b", m):
            return "best_hours"
        if re.search(r"\b(popular|trending|best class|most booked|populaire|tendance)\b", m):
            return "popular_classes"
        if re.search(r"\b(open|closed|hours|timing|horaire|ouvert|fermé)\b", m):
            return "opening_hours"
        if re.search(r"\b(help|support|how do|what can|aide|comment|what are)\b", m):
            return "help"
        if re.search(r"\b(hello|hi|hey|bonjour|salut|مرحبا|السلام|salam|thanks|merci|شكرا)\b", m):
            return "greeting"
        return "help"

    def handle_greeting(self, message=None, client_id=None):
        responses = [
            "Welcome to FlexMatch! I'm your AI fitness assistant with real-time data on 200+ gyms across Tunisia.\n\nAsk me to:\n• Find gyms in your city or near you 📍\n• Check opening hours & peak times\n• Compare membership plans (25–70 DT/month)\n• Get personalized recommendations\n\nTip: Share your location for the most accurate nearby results!",
            "Hey! I'm FlexMatch AI — your guide to every gym in Tunisia. 💪\n\n• Find gyms near your location 📍\n• Check opening hours & prices\n• Book classes & memberships\n• Get AI-powered recommendations\n\nWhat can I help you with today?",
            "Bonjour! Je suis FlexMatch AI — votre assistant pour trouver la meilleure salle de sport en Tunisie.\n\n• Trouver des salles près de vous 📍\n• Consulter les horaires et tarifs\n• Comparer les abonnements (25–70 DT/mois)\n• Gérer vos réservations\n\nComment puis-je vous aider?",
        ]
        return {"response": random.choice(responses), "action": None}

    def handle_help(self, message=None, client_id=None):
        return {
            "response": (
                "Here's what I can do:\n"
                "🏋️ Find gyms by city or area\n"
                "⏰ Check opening hours & peak times\n"
                "💪 Fitness goal recommendations\n"
                "💳 Membership plan info\n"
                "📅 Help with bookings\n"
                "📊 Popular classes & best hours\n\n"
                "Just ask me anything about gyms in Tunisia!"
            ),
            "action": None,
        }

    def handle_fitness_goals(self, message=None, client_id=None):
        return {
            "response": (
                "Here's what I recommend per goal:\n"
                "🏋️ Muscle Building → Look for gyms with free weights, CrossFit, Strength Training\n"
                "🏃 Weight Loss → HIIT, Spinning, Cardio classes\n"
                "🧘 Flexibility → Yoga, Pilates, Stretching classes\n"
                "⚡ General Fitness → Mixed gym with group classes\n\n"
                "Tell me your city and goal — I'll find the perfect gym from our database!"
            ),
            "action": None,
        }

    def handle_membership(self, message=None, client_id=None):
        return {
            "response": (
                "FlexMatch Membership Plans:\n"
                "• Bronze: 25 DT/month — 5 gyms\n"
                "• Silver: 45 DT/month — 15+ gyms + AI recommendations\n"
                "• Gold: 70 DT/month — All gyms + VIP booking + coaching\n\n"
                "All plans include a 7-day free trial! 🎉"
            ),
            "action": None,
        }

    def handle_find_gym(self, message=None, client_id=None):
        city = self._detect_city(message or "") if message else None
        if city:
            gyms = [g for g in _gym_knowledge_base if city.lower() in g["city"].lower() or city.lower() in g["governorate"].lower()]
        else:
            gyms = _gym_knowledge_base

        top = gyms[:5]
        if not top:
            return {"response": f"No gyms found for that location. Browse all gyms on the platform!", "action": {"type": "redirect", "url": "/gyms"}}

        header = f"Here are {len(top)} gyms{' in ' + city if city else ' across Tunisia'}:\n\n"
        lines = []
        for g in top:
            rating = f"⭐ {g['google_score']}/5" if g["google_score"] else ""
            amenities = ", ".join(g["amenities"][:3]) if g["amenities"] else "Standard facilities"
            phone = f" | 📞 {g['phone']}" if g["phone"] else ""
            lines.append(f"🏋️ **{g['name']}** — {g['city']}\n   {rating} | {amenities}{phone}")

        return {
            "response": header + "\n\n".join(lines) + "\n\nVisit FlexMatch to book a session!",
            "action": {"type": "redirect", "url": "/gyms"},
        }

    def handle_book_class(self, message=None, client_id=None):
        if not client_id:
            return {"response": "Please log in first to book a class.", "action": {"type": "redirect", "url": "/login"}}
        return {"response": "Let's find you the perfect class!", "action": {"type": "redirect", "url": "/gyms"}}

    def handle_cancel_booking(self, message=None, client_id=None):
        if not client_id:
            return {"response": "Please log in to manage your bookings.", "action": {"type": "redirect", "url": "/login"}}
        return {"response": "Go to your dashboard to view and cancel bookings.", "action": {"type": "redirect", "url": "/client/dashboard"}}

    def handle_payment(self, message=None, client_id=None):
        return {
            "response": "We accept: Bank Transfer, Credit/Debit Card, Cash, and Flouci mobile payments.\nAll prices in Tunisian Dinar (DT). Sessions: 15–45 DT. Memberships from 25 DT/month.",
            "action": None,
        }

    def handle_opening_hours(self, message=None, client_id=None):
        if message:
            for g in _gym_knowledge_base:
                if g["name"].lower() in message.lower():
                    hours = "Open 24h" if g["is_24_hours"] else g["hours"]
                    phone = f"\n📞 {g['phone']}" if g["phone"] else ""
                    return {
                        "response": f"**{g['name']}** ({g['city']}):\n{hours}{phone}",
                        "action": None,
                    }
        return {
            "response": "General Tunisian gym hours:\n• Mon–Fri: 6:00 AM – 10:00 PM\n• Saturday: 7:00 AM – 9:00 PM\n• Sunday: 8:00 AM – 6:00 PM\n\nMost gyms follow this schedule. Ask me about a specific gym by name for exact hours!",
            "action": None,
        }

    def handle_popular_classes(self, message=None, client_id=None):
        return {
            "response": "Most popular classes in Tunisia:\n1. HIIT Training 🔥\n2. Yoga Flow 🧘\n3. CrossFit 💪\n4. Spinning 🚴\n5. Zumba 💃\n6. Boxing 🥊",
            "action": None,
        }

    def handle_best_hours(self, message=None, client_id=None):
        return {
            "response": "Best times to visit:\n⚡ Peak (busy): Mon–Fri 7–9 AM & 5–8 PM\n✅ Quiet: 10 AM–4 PM on weekdays\n🌅 Early birds: 5–7 AM for empty gym\n📅 Weekends: Quieter in the morning",
            "action": None,
        }

    def handle_recommendations(self, message=None, client_id=None):
        if not client_id:
            return {"response": "Log in to get personalized gym recommendations based on your profile!", "action": {"type": "redirect", "url": "/login"}}
        return {"response": "Based on your profile, here are gyms matching your goals!", "action": {"type": "api_call", "endpoint": f"/api/ai/recommendations/{client_id}"}}

    def handle_gym_specific_recommendation(self, gym_data: dict, language: str = "en") -> dict:
        """Generate a one-sentence high-impact recommendation for a specific gym."""
        name = gym_data.get("name", "this gym")
        city = gym_data.get("city", "Tunisia")
        rating = gym_data.get("google_score", "N/A")
        amenities = ", ".join(gym_data.get("amenities", []))
        
        system_prompt = f"""You are FlexMatch AI. Write a single, punchy, persuasive sentence (max 25 words) recommending {name} in {city}.
        Base it on its {rating}/5 rating and amenities: {amenities}. 
        Focus on value and atmosphere. Respond in {language}."""
        
        user_msg = f"Why should I join {name}?"
        ai_response = call_openrouter(system_prompt, user_msg, max_tokens=100)
        
        if not ai_response:
            return {"response": f"{name} is a top-rated choice in {city} offering excellent facilities."}
            
        return {"response": ai_response}

    # -----------------------------------------------------------------------
    # Main entry point
    # -----------------------------------------------------------------------

    def process_message(self, message: str, client_id: str = None, lat: float = None, lng: float = None) -> dict:
        if not message or not message.strip():
            return {"response": "I didn't catch that. Ask me about gyms, bookings, fitness, or membership!", "action": None}

        language = self.detect_language(message)
        
        # Check if user is asking for location-based info but we don't have lat/lng
        m_lower = message.lower()
        _location_keywords = ("near me", "nearest", "around me", "nearby", "close to me", "in my area", "my location", "where i am", "closest")
        if any(kw in m_lower for kw in _location_keywords) and (lat is None or lng is None):
            return {
                "response": "I'd love to find the best gyms near you! Could you please share your location so I can give you the most accurate recommendations?",
                "action": {"type": "REQUEST_LOCATION"}
            }

        city_filter = self._detect_city(message)
        user_data = self.fetch_user_data(client_id)
        platform_gyms = self.fetch_platform_gyms()

        system_prompt = self.build_system_prompt(
            language=language,
            user_data=user_data,
            platform_gyms=platform_gyms,
            city_filter=city_filter,
        )

        # If we HAVE coordinates, inject them into the prompt
        if lat is not None and lng is not None:
            system_prompt += f"\nUSER CURRENT COORDINATES: Lat {lat}, Lng {lng}. Find the nearest gyms from the database above using these coordinates."

        ai_response = call_openrouter(system_prompt, message)
        if ai_response:
            return {"response": ai_response, "action": None}

        intent = self.classify_intent(message)
        handler = self.intents.get(intent, self.handle_greeting)
        return handler(message, client_id)


def chat_with_assistant(message: str, client_id: str = None, latitude: float = None, longitude: float = None) -> dict:
    """Main entry point for FastAPI."""
    return ChatAssistant().process_message(message, client_id, latitude, longitude)


def generate_gym_recommendation(gym_id: str, language: str = "en") -> dict:
    """Generate a specific recommendation for a single gym."""
    db = _get_db()
    if db is None:
        return {"response": "Highly recommended for its quality equipment and atmosphere."}
        
    try:
        oid = _to_object_id(gym_id)
        gym = db.gyms.find_one({"_id": oid})
        if not gym:
            return {"response": "A premier fitness destination in Tunisia."}
            
        # Map DB fields to what the handler expects
        amenities_data = gym.get("amenities", {})
        amenities_list = [k.replace("amenities_", "").replace("_", " ").title() for k, v in amenities_data.items() if v]
        
        gym_info = {
            "name": gym.get("name"),
            "city": (gym.get("address") or {}).get("city"),
            "google_score": gym.get("rating"),
            "amenities": amenities_list
        }
        
        return ChatAssistant().handle_gym_specific_recommendation(gym_info, language)
    except Exception as exc:
        logger.error("generate_gym_recommendation failed: %s", exc)
        return {"response": "An excellent choice for reaching your fitness goals."}


if __name__ == "__main__":
    assistant = ChatAssistant()
    test_messages = [
        "Hello!",
        "Find me a gym in Tunis",
        "What are the opening hours of Triangle Fitness?",
        "What membership plans do you offer?",
        "I want to build muscle, which gym do you recommend in La Marsa?",
    ]
    for msg in test_messages:
        result = assistant.process_message(msg)
        print(f"\nQ: {msg}\nA: {result['response']}\n")
