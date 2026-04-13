import pandas as pd
import numpy as np
from pymongo import MongoClient
from bson import ObjectId
from dotenv import load_dotenv
from datetime import datetime, timedelta
import os

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/flexmatch")

def get_popular_classes(gym_id):
    client = MongoClient(MONGO_URI)
    db = client.get_default_database()

    # Get all completed/confirmed bookings for this gym
    gym_object_id = ObjectId(gym_id) if isinstance(gym_id, str) else gym_id
    bookings = list(db.bookings.find(
        {"gymId": gym_object_id, "status": {"$in": ["COMPLETED", "CONFIRMED"]}},
        {"serviceId": 1, "createdAt": 1}
    ))

    if not bookings:
        client.close()
        return {"error": "No booking data found for this gym"}

    # Build DataFrame
    df = pd.DataFrame(bookings)
    df["createdAt"] = pd.to_datetime(df.get("createdAt", datetime.now()))
    df["month"] = df["createdAt"].dt.to_period("M")

    # Get current and last month
    current_month = pd.Period(datetime.now(), freq='M')
    last_month = current_month - 1

    # Count bookings by service
    service_counts = df["serviceId"].value_counts().reset_index()
    service_counts.columns = ["serviceId", "total_bookings"]

    # Get service names and details
    service_ids = service_counts["serviceId"].tolist()
    services = {}
    for service_id in service_ids:
        service = db.services.find_one({"_id": service_id})
        if service:
            services[str(service["_id"])] = {
                "name": service.get("name", "Unknown"),
                "type": service.get("type", "CLASS"),
                "price": service.get("price", 0),
            }

    # Calculate trends (current month vs last month)
    current_bookings = df[df["month"] == current_month]["serviceId"].value_counts().to_dict()
    last_bookings = df[df["month"] == last_month]["serviceId"].value_counts().to_dict()

    # Top 5 classes
    top_classes = []
    for idx, row in service_counts.head(5).iterrows():
        service_id_str = str(row["serviceId"])
        current_count = current_bookings.get(row["serviceId"], 0)
        last_count = last_bookings.get(row["serviceId"], 0)

        # Calculate trend
        if last_count == 0:
            trend_pct = 100 if current_count > 0 else 0
        else:
            trend_pct = round(((current_count - last_count) / last_count) * 100, 1)

        trend_label = "📈 Up" if trend_pct > 0 else "📉 Down" if trend_pct < 0 else "➡️  Stable"

        service_info = services.get(service_id_str, {"name": "Unknown", "type": "CLASS", "price": 0})

        top_classes.append({
            "serviceId": service_id_str,
            "name": service_info.get("name"),
            "type": service_info.get("type"),
            "price": service_info.get("price"),
            "total_bookings": int(row["total_bookings"]),
            "current_month_bookings": current_count,
            "last_month_bookings": last_count,
            "trend_percentage": trend_pct,
            "trend": trend_label,
        })

    client.close()

    return {
        "gymId": str(gym_id),
        "total_bookings": int(df.shape[0]),
        "unique_services": len(service_counts),
        "top_5_classes": top_classes,
    }


if __name__ == "__main__":
    client = MongoClient(MONGO_URI)
    db = client.get_default_database()
    gym = db.gyms.find_one({"isSeedData": True})
    client.close()

    if gym:
        result = get_popular_classes(gym["_id"])
        if "error" not in result:
            print(f"🎯 Popular Classes for: {gym['name']}")
            print(f"📊 Total bookings: {result['total_bookings']}")
            print(f"📚 Unique services: {result['unique_services']}")
            print(f"\n🏆 Top 5 Classes:")
            for i, cls in enumerate(result["top_5_classes"], 1):
                print(f"   {i}. {cls['name']} ({cls['type']})")
                print(f"      💰 {cls['price']} DT | 📥 {cls['total_bookings']} bookings")
                print(f"      📈 This month: {cls['current_month_bookings']} | Last month: {cls['last_month_bookings']}")
                print(f"      🔄 Trend: {cls['trend_percentage']:+.1f}% {cls['trend']}")
        else:
            print("Error:", result["error"])
