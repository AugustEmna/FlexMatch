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
    db = client.get_default_database()

    # Get all paid payments for this gym
    gym_object_id = ObjectId(gym_id) if isinstance(gym_id, str) else gym_id
    payments = list(db.payments.find(
        {"gymId": gym_object_id, "status": "PAID"},
        {"amount": 1, "paidAt": 1}
    ))

    client.close()

    if len(payments) < 7:
        return {"error": "Not enough data to forecast"}

    # Build DataFrame
    df = pd.DataFrame(payments)
    df["ds"] = pd.to_datetime(df["paidAt"]).dt.floor("D")
    df = df.groupby("ds")["amount"].sum().reset_index()
    df.columns = ["ds", "y"]
    df = df.sort_values("ds")

    # Fill missing days with 0
    if len(df) > 0:
        date_range = pd.date_range(df["ds"].min(), df["ds"].max())
        df = df.set_index("ds").reindex(date_range, fill_value=0).reset_index()
        df.columns = ["ds", "y"]

    # Simple forecasting using moving average and trend
    if len(df) >= 7:
        # Calculate 7-day moving average
        df['ma_7'] = df['y'].rolling(window=7).mean()

        # Calculate trend (linear regression on last 30 days)
        recent_df = df.tail(30) if len(df) >= 30 else df
        if len(recent_df) >= 7:
            x = np.arange(len(recent_df))
            y = recent_df['y'].values
            slope, intercept = np.polyfit(x, y, 1)
            trend = slope * len(recent_df) + intercept
        else:
            trend = df['y'].mean()

        # Generate forecast
        last_date = df['ds'].max()
        forecast_dates = pd.date_range(last_date + pd.Timedelta(days=1), periods=periods, freq='D')

        # Use combination of recent average and trend
        recent_avg = df['y'].tail(7).mean()
        forecast_values = []
        for i in range(periods):
            # Add some randomness and trend
            base_value = recent_avg + (trend - recent_avg) * 0.1 * i
            # Add weekly seasonality (higher on weekends)
            day_of_week = forecast_dates[i].dayofweek
            seasonality = 1.0 + 0.2 * (1 if day_of_week >= 5 else 0)  # +20% on weekends
            forecast_value = max(0, base_value * seasonality * (0.8 + np.random.random() * 0.4))  # ±20% variation
            forecast_values.append(round(forecast_value, 2))

        forecast_df = pd.DataFrame({
            'ds': forecast_dates,
            'yhat': forecast_values,
            'yhat_lower': [max(0, v * 0.7) for v in forecast_values],
            'yhat_upper': [v * 1.3 for v in forecast_values]
        })

        # Calculate total forecast
        total_forecast = forecast_df['yhat'].sum()

        return {
            "forecast": forecast_df.to_dict('records'),
            "total_forecast": round(total_forecast, 2),
            "periods": periods,
            "confidence": "medium",
            "data_points": len(df)
        }

    return {"error": "Insufficient data for forecasting"}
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