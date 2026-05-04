import pandas as pd
import numpy as np
from pymongo import MongoClient
from bson import ObjectId
from dotenv import load_dotenv
import os

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/flexmatch")


def forecast_revenue(gym_id, periods=30):
    client = MongoClient(MONGO_URI)
    try:
        db = client.get_default_database()

        gym_object_id = ObjectId(gym_id) if isinstance(gym_id, str) else gym_id
        payments = list(db.payments.find(
            {"gymId": gym_object_id, "status": "PAID"},
            {"amount": 1, "paidAt": 1}
        ))
    finally:
        client.close()

    if len(payments) < 7:
        return {"error": "Not enough data to forecast"}

    df = pd.DataFrame(payments)
    df["ds"] = pd.to_datetime(df["paidAt"]).dt.floor("D")
    df = df.groupby("ds")["amount"].sum().reset_index()
    df.columns = ["ds", "y"]
    df = df.sort_values("ds")

    # Fill missing days with 0
    date_range = pd.date_range(df["ds"].min(), df["ds"].max())
    df = df.set_index("ds").reindex(date_range, fill_value=0).reset_index()
    df.columns = ["ds", "y"]

    if len(df) < 7:
        return {"error": "Insufficient data for forecasting"}

    # Monthly history
    df["month"] = df["ds"].dt.to_period("M")
    monthly = df.groupby("month")["y"].sum().reset_index()
    monthly["month"] = monthly["month"].astype(str)
    monthly["y"] = monthly["y"].round(2)

    # Trend via linear regression on last 30 days
    recent_df = df.tail(30) if len(df) >= 30 else df
    x = np.arange(len(recent_df))
    y = recent_df["y"].values
    slope, intercept = np.polyfit(x, y, 1)
    trend = slope * len(recent_df) + intercept

    recent_avg = df["y"].tail(7).mean()
    last_date = df["ds"].max()
    forecast_dates = pd.date_range(last_date + pd.Timedelta(days=1), periods=periods, freq="D")

    forecast_values = []
    for i, date in enumerate(forecast_dates):
        base = recent_avg + (trend - recent_avg) * 0.1 * i
        # +20% on weekends
        seasonality = 1.2 if date.dayofweek >= 5 else 1.0
        value = max(0, base * seasonality * (0.8 + np.random.random() * 0.4))
        forecast_values.append(round(value, 2))

    daily_forecast = [
        {
            "ds": str(forecast_dates[i].date()),
            "yhat": forecast_values[i],
            "yhat_lower": round(max(0, forecast_values[i] * 0.7), 2),
            "yhat_upper": round(forecast_values[i] * 1.3, 2),
        }
        for i in range(periods)
    ]

    total_predicted = round(sum(forecast_values), 2)
    avg_daily = round(total_predicted / periods, 2)
    best_idx = int(np.argmax(forecast_values))
    best_day = str(forecast_dates[best_idx].date())

    return {
        "gymId": str(gym_id),
        "forecast_days": periods,
        "total_predicted_revenue": total_predicted,
        "avg_daily_revenue": avg_daily,
        "best_predicted_day": best_day,
        "daily_forecast": daily_forecast,
        "monthly_history": monthly.to_dict(orient="records"),
    }


if __name__ == "__main__":
    client = MongoClient(MONGO_URI)
    db = client.get_default_database()
    gym = db.gyms.find_one({"isSeedData": True})
    client.close()

    if gym:
        result = forecast_revenue(gym["_id"])
        if "error" not in result:
            print(f"💰 Total predicted revenue (next 30 days): {result['total_predicted_revenue']} DT")
            print(f"📊 Average daily revenue: {result['avg_daily_revenue']} DT")
            print(f"📅 Best predicted day: {result['best_predicted_day']}")
            print(f"\n📈 Monthly history:")
            for m in result["monthly_history"]:
                print(f"   {m['month']} → {m['y']} DT")
        else:
            print("Error:", result["error"])
