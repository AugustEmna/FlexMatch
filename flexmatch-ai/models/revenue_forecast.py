import pandas as pd
import numpy as np
from pymongo import MongoClient
from dotenv import load_dotenv
from prophet import Prophet
import warnings
warnings.filterwarnings('ignore')
import os

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/flexmatch_test")

def forecast_revenue(gym_id, periods=30):
    client = MongoClient(MONGO_URI)
    db = client.get_default_database()

    # Get all paid payments for this gym
    payments = list(db.payments.find(
        {"gymId": gym_id, "status": "PAID"},
        {"amount": 1, "paidAt": 1}
    ))

    client.close()

    if len(payments) < 30:
        return {"error": "Not enough data to forecast"}

    # Build DataFrame
    df = pd.DataFrame(payments)
    df["ds"] = pd.to_datetime(df["paidAt"]).dt.floor("D")
    df = df.groupby("ds")["amount"].sum().reset_index()
    df.columns = ["ds", "y"]
    df = df.sort_values("ds")

    # Fill missing days with 0
    date_range = pd.date_range(df["ds"].min(), df["ds"].max())
    df = df.set_index("ds").reindex(date_range, fill_value=0).reset_index()
    df.columns = ["ds", "y"]

    # Train Prophet model
    model = Prophet(
        yearly_seasonality=False,
        weekly_seasonality=True,
        daily_seasonality=False,
        changepoint_prior_scale=0.05,
    )
    model.fit(df)

    # Forecast next 30 days
    future = model.make_future_dataframe(periods=periods)
    forecast = model.predict(future)

    # Get only future predictions
    future_forecast = forecast[forecast["ds"] > df["ds"].max()][
        ["ds", "yhat", "yhat_lower", "yhat_upper"]
    ].copy()

    future_forecast["yhat"] = future_forecast["yhat"].clip(lower=0).round(2)
    future_forecast["yhat_lower"] = future_forecast["yhat_lower"].clip(lower=0).round(2)
    future_forecast["yhat_upper"] = future_forecast["yhat_upper"].clip(lower=0).round(2)
    future_forecast["ds"] = future_forecast["ds"].dt.strftime("%Y-%m-%d")

    # Historical monthly summary
    df["month"] = pd.to_datetime(df["ds"]).dt.to_period("M")
    monthly = df.groupby("month")["y"].sum().reset_index()
    monthly["month"] = monthly["month"].astype(str)
    monthly["y"] = monthly["y"].round(2)

    total_predicted = round(future_forecast["yhat"].sum(), 2)
    avg_daily = round(future_forecast["yhat"].mean(), 2)
    best_day = future_forecast.loc[future_forecast["yhat"].idxmax(), "ds"]

    return {
        "gymId": str(gym_id),
        "forecast_days": periods,
        "total_predicted_revenue": total_predicted,
        "avg_daily_revenue": avg_daily,
        "best_predicted_day": best_day,
        "daily_forecast": future_forecast.to_dict(orient="records"),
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