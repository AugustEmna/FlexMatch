import pandas as pd
import numpy as np
from pymongo import MongoClient
from dotenv import load_dotenv
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing import MultiLabelBinarizer
import os

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/flexmatch_test")

FITNESS_GOAL_SERVICES = {
    "Lose weight":          ["Zumba", "CrossFit", "Spinning", "Swimming", "Aqua Aerobics"],
    "Build muscle":         ["Strength Training", "CrossFit", "Personal Training", "Boxing"],
    "Improve endurance":    ["CrossFit", "Spinning", "Swimming", "Morning Yoga"],
    "Stay fit":             ["Morning Yoga", "Pilates", "Zumba", "Swimming"],
    "Train for competition":["Boxing", "CrossFit", "Personal Training", "Strength Training"],
    "Stress relief":        ["Morning Yoga", "Pilates", "Swimming", "Aqua Aerobics"],
    "Flexibility":          ["Morning Yoga", "Pilates", "Zumba"],
}

def haversine_distance(lat1, lon1, lat2, lon2):
    R = 6371
    lat1, lon1, lat2, lon2 = map(np.radians, [lat1, lon1, lat2, lon2])
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = np.sin(dlat/2)**2 + np.cos(lat1) * np.cos(lat2) * np.sin(dlon/2)**2
    return R * 2 * np.arcsin(np.sqrt(a))

def recommend_gyms(client_id, top_n=5):
    client = MongoClient(MONGO_URI)
    db = client.get_default_database()

    # Get client info
    user = db.users.find_one({"_id": client_id})
    if not user:
        return {"error": "Client not found"}

    fitness_goal = user.get("fitnessGoals", "Stay fit")
    if isinstance(fitness_goal, list):
        fitness_goal = fitness_goal[0] if fitness_goal else "Stay fit"
    if not fitness_goal or fitness_goal not in FITNESS_GOAL_SERVICES:
        fitness_goal = "Stay fit"
    client_location = user.get("location", {}).get("coordinates", [10.1815, 36.8065])
    client_lng, client_lat = client_location[0], client_location[1]

    # Get gyms
    gyms = list(db.gyms.find({"isActive": True}))
    if not gyms:
        return {"error": "No gyms found"}

    # Get services for each gym
    gym_services = {}
    for gym in gyms:
        services = list(db.services.find(
            {"gymId": gym["_id"], "isActive": True},
            {"name": 1}
        ))
        gym_services[str(gym["_id"])] = [s["name"] for s in services]

    # Get client's past bookings
    past_bookings = list(db.bookings.find(
        {"clientId": client_id, "status": {"$in": ["COMPLETED", "CONFIRMED"]}},
        {"gymId": 1, "serviceId": 1}
    ))
    booked_gym_ids = set(str(b["gymId"]) for b in past_bookings)

    # Preferred services based on fitness goal
    preferred_services = FITNESS_GOAL_SERVICES.get(fitness_goal, ["Morning Yoga"])

    # Score each gym
    scored_gyms = []
    for gym in gyms:
        gym_id_str = str(gym["_id"])
        services = gym_services.get(gym_id_str, [])

        # Service match score
        matching = len(set(services) & set(preferred_services))
        service_score = matching / max(len(preferred_services), 1)

        # Distance score (closer = higher score)
        gym_coords = gym.get("location", {}).get("coordinates", [10.1815, 36.8065])
        gym_lng, gym_lat = gym_coords[0], gym_coords[1]
        distance_km = haversine_distance(client_lat, client_lng, gym_lat, gym_lng)
        distance_score = 1 / (1 + distance_km * 0.1)

        # Rating score
        rating_score = gym.get("rating", 3.0) / 5.0

        # Already visited bonus
        visited_bonus = 0.1 if gym_id_str in booked_gym_ids else 0

        # Final score
        final_score = (
            service_score * 0.45 +
            distance_score * 0.30 +
            rating_score * 0.20 +
            visited_bonus * 0.05
        )

        scored_gyms.append({
            "gymId": gym_id_str,
            "name": gym["name"],
            "city": gym.get("address", {}).get("city", ""),
            "rating": gym.get("rating", 0),
            "distance_km": round(distance_km, 2),
            "matching_services": list(set(services) & set(preferred_services)),
            "all_services": services,
            "score": round(final_score, 4),
            "previously_visited": gym_id_str in booked_gym_ids,
        })

    # Sort by score
    scored_gyms.sort(key=lambda x: x["score"], reverse=True)
    top_gyms = scored_gyms[:top_n]

    client.close()

    return {
        "clientId": str(client_id),
        "fitnessGoal": fitness_goal,
        "preferredServices": preferred_services,
        "recommendations": top_gyms,
    }


if __name__ == "__main__":
    client = MongoClient(MONGO_URI)
    db = client.get_default_database()
    user = db.users.find_one({"role": "CLIENT", "isSeedData": True})
    client.close()

    if user:
        result = recommend_gyms(user["_id"])
        print(f"🎯 Recommendations for: {user['firstName']} ({result['fitnessGoal']})")
        print(f"🏋️  Preferred services: {result['preferredServices']}")
        print(f"\n🏆 Top {len(result['recommendations'])} gyms:")
        for i, gym in enumerate(result["recommendations"], 1):
            print(f"   {i}. {gym['name']} — {gym['city']}")
            print(f"      ⭐ Rating: {gym['rating']} | 📍 {gym['distance_km']} km")
            print(f"      ✅ Matching: {gym['matching_services']}")
            print(f"      🎯 Score: {gym['score']}")