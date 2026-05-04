import pandas as pd
import numpy as np
from pymongo import MongoClient
from bson import ObjectId
from dotenv import load_dotenv
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error
import os

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/flexmatch")

def estimate_capacity(gym_id):
    client = MongoClient(MONGO_URI)
    try:
        db = client.get_default_database()

        gym_object_id = ObjectId(gym_id) if isinstance(gym_id, str) else gym_id
        timeslots = list(db.timeslots.find(
            {"gymId": gym_object_id},
            {"date": 1, "startTime": 1, "bookedSpots": 1, "availableSpots": 1}
        ))
    finally:
        client.close()

    if len(timeslots) < 50:
        return {"error": "Not enough data to estimate capacity"}

    # Build DataFrame
    df = pd.DataFrame(timeslots)
    df["hour"] = df["startTime"].str.split(":").str[0].astype(int)
    df["date"] = pd.to_datetime(df["date"])
    df["day_of_week"] = df["date"].dt.dayofweek
    df["month"] = df["date"].dt.month
    df["occupancy_rate"] = df["bookedSpots"] / df["availableSpots"].replace(0, 1)

    # Features
    X = df[["hour", "day_of_week", "month"]].values
    y = df["occupancy_rate"].values

    # Train Random Forest
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    # Evaluate
    y_pred = model.predict(X_test)
    mae = round(mean_absolute_error(y_test, y_pred), 4)

    # Predict for next 24 hours
    now = pd.Timestamp.now()
    predictions = []
    for hour in range(6, 23):
        features = np.array([[hour, now.dayofweek, now.month]])
        predicted_rate = float(model.predict(features)[0])
        predicted_rate = max(0, min(1, predicted_rate))

        if predicted_rate >= 0.7:
            status = "🔴 Very Busy"
        elif predicted_rate >= 0.5:
            status = "🟠 Busy"
        elif predicted_rate >= 0.3:
            status = "🟡 Moderate"
        else:
            status = "🟢 Quiet"

        predictions.append({
            "hour": f"{hour:02d}:00",
            "predicted_occupancy": round(predicted_rate * 100, 1),
            "status": status,
        })

    # Current hour prediction
    current_hour = now.hour
    current_features = np.array([[current_hour, now.dayofweek, now.month]])
    current_prediction = float(model.predict(current_features)[0])
    current_prediction = max(0, min(1, current_prediction))

    return {
        "gymId": str(gym_id),
        "model_mae": mae,
        "current_hour": f"{current_hour:02d}:00",
        "current_predicted_occupancy": round(current_prediction * 100, 1),
        "current_status": "🔴 Very Busy" if current_prediction >= 0.7
                         else "🟠 Busy" if current_prediction >= 0.5
                         else "🟡 Moderate" if current_prediction >= 0.3
                         else "🟢 Quiet",
        "hourly_predictions": predictions,
    }


if __name__ == "__main__":
    client = MongoClient(MONGO_URI)
    db = client.get_default_database()
    gym = db.gyms.find_one({"isSeedData": True})
    client.close()

    if gym:
        result = estimate_capacity(gym["_id"])
        if "error" not in result:
            print(f"🏋️  Gym: {gym['name']}")
            print(f"📊 Model MAE: {result['model_mae']}")
            print(f"⏰ Current hour ({result['current_hour']}): {result['current_predicted_occupancy']}% — {result['current_status']}")
            print(f"\n📅 Today's predictions:")
            for p in result["hourly_predictions"]:
                bar = "█" * int(p["predicted_occupancy"] / 10)
                print(f"   {p['hour']} {bar:<10} {p['predicted_occupancy']}% {p['status']}")
        else:
            print("Error:", result["error"])