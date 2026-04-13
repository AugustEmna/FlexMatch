import pandas as pd
import numpy as np
from pymongo import MongoClient
from bson import ObjectId
from dotenv import load_dotenv
import os

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/flexmatch")

def get_peak_hours(gym_id: str):
    client = MongoClient(MONGO_URI)
    db = client.get_default_database()

    # Get all timeslots for this gym
    gym_object_id = ObjectId(gym_id) if isinstance(gym_id, str) else gym_id
    timeslots = list(db.timeslots.find(
        {"gymId": gym_object_id},
        {"startTime": 1, "bookedSpots": 1, "availableSpots": 1, "date": 1}
    ))

    if not timeslots:
        return {"error": "No data found for this gym"}

    # Build DataFrame
    df = pd.DataFrame(timeslots)
    df["hour"] = df["startTime"].str.split(":").str[0].astype(int)
    df["occupancy_rate"] = df["bookedSpots"] / df["availableSpots"].replace(0, 1)
    df["day_of_week"] = pd.to_datetime(df["date"]).dt.dayofweek

    # Average occupancy by hour
    hourly = df.groupby("hour")["occupancy_rate"].mean().reset_index()
    hourly.columns = ["hour", "avg_occupancy"]
    hourly["avg_occupancy"] = hourly["avg_occupancy"].round(3)

    # Average occupancy by day of week
    daily = df.groupby("day_of_week")["occupancy_rate"].mean().reset_index()
    daily.columns = ["day_of_week", "avg_occupancy"]
    daily["avg_occupancy"] = daily["avg_occupancy"].round(3)

    day_names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
    daily["day_name"] = daily["day_of_week"].apply(lambda x: day_names[x])

    # Find peak and off-peak hours
    sorted_hours = hourly.sort_values("avg_occupancy", ascending=False)
    peak_hours = sorted_hours.head(3)["hour"].tolist()
    off_peak_hours = sorted_hours.tail(3)["hour"].tolist()

    # Label each hour
    def label_hour(hour, avg):
        if avg >= 0.7: return "🔴 Very Busy"
        if avg >= 0.5: return "🟠 Busy"
        if avg >= 0.3: return "🟡 Moderate"
        return "🟢 Quiet"

    hourly["label"] = hourly.apply(lambda r: label_hour(r["hour"], r["avg_occupancy"]), axis=1)

    client.close()

    return {
        "gymId": str(gym_id),
        "hourly_data": hourly.to_dict(orient="records"),
        "daily_data": daily.to_dict(orient="records"),
        "peak_hours": [f"{h:02d}:00" for h in peak_hours],
        "off_peak_hours": [f"{h:02d}:00" for h in off_peak_hours],
        "best_time_to_visit": f"{off_peak_hours[0]:02d}:00",
        "busiest_time": f"{peak_hours[0]:02d}:00",
    }


if __name__ == "__main__":
    # Test with first gym in DB
    client = MongoClient(MONGO_URI)
    db = client.get_default_database()
    gym = db.gyms.find_one({"isSeedData": True})
    client.close()

    if gym:
        result = get_peak_hours(gym["_id"])
        print("Peak Hours:", result["peak_hours"])
        print("Best time to visit:", result["best_time_to_visit"])
        print("Busiest time:", result["busiest_time"])
        print("\nHourly data sample:")
        for h in result["hourly_data"][:5]:
            print(f"  {h['hour']:02d}:00 → {h['avg_occupancy']*100:.1f}% {h['label']}")