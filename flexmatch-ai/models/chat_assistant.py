import re
from pymongo import MongoClient
from dotenv import load_dotenv
from datetime import datetime
import os

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/flexmatch_test")

class ChatAssistant:
    def __init__(self):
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
        }

    def classify_intent(self, message: str):
        """Classify user message into an intent"""
        message_lower = message.lower().strip()

        # Greeting patterns
        if re.search(r"(hello|hi|hey|greetings|good morning|good afternoon|good evening)", message_lower):
            return "greeting"

        # Find gym patterns
        if re.search(r"(find gym|search gym|where is|gym near|gym in|show me gyms|available gyms)", message_lower):
            return "find_gym"

        # Book class patterns
        if re.search(r"(book|register|sign up|enroll|reserve|schedule|book class|book session)", message_lower):
            return "book_class"

        # Cancel booking patterns
        if re.search(r"(cancel|delete|remove|unbook|refund)", message_lower):
            return "cancel_booking"

        # Payment patterns
        if re.search(r"(payment|pay|invoice|receipt|price|cost|how much|transaction)", message_lower):
            return "payment"

        # Opening hours patterns
        if re.search(r"(open|closed|hours|timing|when open|working hours|schedule)", message_lower):
            return "opening_hours"

        # Popular classes patterns
        if re.search(r"(popular|trending|best classes|most booked|favorite)", message_lower):
            return "popular_classes"

        # Best hours patterns
        if re.search(r"(best time|best hours|peak hours|busy|quiet|when is busy|avoid crowd)", message_lower):
            return "best_hours"

        # Recommendations patterns
        if re.search(r"(recommend|suggest|what gym|suitable gym|best gym|gym for me)", message_lower):
            return "recommendations"

        return "greeting"  # Default intent

    def extract_gym_name(self, message: str):
        """Extract gym name from message"""
        # Look for gym names mentioned in the message
        gym_keywords = ["tunis", "sfax", "sousse", "bizerte", "nabeul", "monastir", "gabès", "le kef", "fitzone", "power house", "elite", "gold's", "iron", "fitlife", "champion", "profit", "muscle", "olympia", "victory", "strong nation", "golden", "oxygen", "sicca"]
        message_lower = message.lower()
        for keyword in gym_keywords:
            if keyword in message_lower:
                return keyword
        return None

    def handle_greeting(self, client_id=None):
        """Handle greeting intent"""
        responses = [
            "👋 Welcome to FlexMatch! How can I help you today?",
            "Hello! 🎉 I'm here to help you find the perfect gym or manage your bookings.",
            "Hey there! 💪 What can I do for you?",
        ]
        return {
            "response": responses[0],
            "action": None,
        }

    def handle_find_gym(self, message: str, client_id=None):
        """Handle find gym intent"""
        gym_name = self.extract_gym_name(message)
        return {
            "response": "🏋️  Looking for gyms? I can help you find the perfect one! You can filter by location (Tunis, Sfax, Sousse, etc.) or services you're interested in. Let me redirect you to our gym listing.",
            "action": {
                "type": "redirect",
                "url": "/gyms",
                "params": {"search": gym_name} if gym_name else {},
            },
        }

    def handle_book_class(self, client_id=None):
        """Handle book class intent"""
        if not client_id:
            return {
                "response": "📅 To book a class, please log in first! Once logged in, you can browse gyms, view available classes, and make bookings.",
                "action": {
                    "type": "redirect",
                    "url": "/login",
                },
            }
        return {
            "response": "🎊 Great! Let's book a class for you. You can browse available classes at gyms near you.",
            "action": {
                "type": "redirect",
                "url": "/gyms",
            },
        }

    def handle_cancel_booking(self, client_id=None):
        """Handle cancel booking intent"""
        if not client_id:
            return {
                "response": "❌ Please log in to manage your bookings.",
                "action": {
                    "type": "redirect",
                    "url": "/login",
                },
            }
        return {
            "response": "📋 You can view and cancel your bookings in your profile. Go to 'My Bookings' to manage your reservations.",
            "action": {
                "type": "redirect",
                "url": "/profile/bookings",
            },
        }

    def handle_payment(self, client_id=None):
        """Handle payment intent"""
        return {
            "response": "💳 All prices are in Tunisian Dinars (DT). We accept Stripe, PayPal, and Cash payment methods. You can view your payment history and invoices in your profile.",
            "action": {
                "type": "redirect",
                "url": "/profile/payments",
            } if client_id else None,
        }

    def handle_opening_hours(self, client_id=None):
        """Handle opening hours intent"""
        return {
            "response": "🕒 Gym opening hours vary by location. Most gyms operate from 6:00 AM to 10:00 PM. You can view specific hours for each gym on their profile page.",
            "action": {
                "type": "api_call",
                "endpoint": "/api/gyms",
                "description": "View gym details for specific hours",
            },
        }

    def handle_popular_classes(self, client_id=None):
        """Handle popular classes intent"""
        return {
            "response": "🎯 Popular classes vary by gym, but commonly booked ones include Cross Fit, Zumba, Morning Yoga, and Personal Training. Check the gym's profile to see their most popular classes!",
            "action": {
                "type": "api_call",
                "endpoint": "/api/ai/popular/{gymId}",
                "description": "Get popular classes for a specific gym",
            },
        }

    def handle_best_hours(self, client_id=None):
        """Handle best hours intent"""
        return {
            "response": "⏰ Each gym has different peak and off-peak hours. Early mornings (6-8 AM) and late evenings (7-9 PM) tend to be busier. Check our capacity insights to find the best time to visit!",
            "action": {
                "type": "api_call",
                "endpoint": "/api/ai/peak-hours/{gymId}",
                "description": "Get best visit times for a specific gym",
            },
        }

    def handle_recommendations(self, client_id=None):
        """Handle recommendations intent"""
        if not client_id:
            return {
                "response": "👤 I can recommend gyms based on your fitness goals! Please log in so I can personalize recommendations for you.",
                "action": {
                    "type": "redirect",
                    "url": "/login",
                },
            }
        return {
            "response": "🎯 Based on your fitness profile, I've found some great gym recommendations for you!",
            "action": {
                "type": "api_call",
                "endpoint": f"/api/ai/recommendations/{client_id}",
                "description": "Get personalized gym recommendations",
            },
        }

    def process_message(self, message: str, client_id: str = None):
        """Process user message and return response"""
        if not message or not message.strip():
            return {
                "response": "I didn't understand that. How can I help you? You can ask me about gyms, bookings, payments, or recommendations!",
                "action": None,
            }

        # Classify intent
        intent = self.classify_intent(message)

        # Get handler
        handler = self.intents.get(intent, self.handle_greeting)

        # Call handler
        if intent in ["find_gym", "book_class", "cancel_booking", "popular_classes", "best_hours", "recommendations"]:
            result = handler(message, client_id)
        else:
            result = handler(client_id)

        return result


def chat_with_assistant(message: str, client_id: str = None):
    """Main chat function"""
    assistant = ChatAssistant()
    return assistant.process_message(message, client_id)


if __name__ == "__main__":
    assistant = ChatAssistant()

    # Test conversations
    test_messages = [
        "Hello!",
        "Find me a gym near Tunis",
        "How much does it cost?",
        "What are the best gyms for building muscle?",
        "I want to cancel my booking",
        "What are the popular classes?",
        "What time is the gym usually busy?",
        "Can I book a class?",
    ]

    print("🤖 FlexMatch Chat Assistant Demo\n" + "=" * 50)
    for msg in test_messages:
        result = assistant.process_message(msg)
        print(f"\n👤 User: {msg}")
        print(f"🤖 Assistant: {result['response']}")
        if result["action"]:
            print(f"   Action: {result['action']}")
