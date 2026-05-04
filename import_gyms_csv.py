import csv
import json
import os
import sys
from datetime import datetime, timezone, timedelta
from pathlib import Path
from pymongo import MongoClient, UpdateOne
import random

# ── Configuration ─────────────────────────────────────────────────────────────
MONGO_URI = "mongodb://127.0.0.1:27017/flexmatch"
CSV_PATH  = Path(__file__).parent / "attached_assets" / "gyms_live_1777639699377.csv"

SYSTEM_OWNER_EMAIL = "system-import@flexmatch.internal"

# ── Helpers ───────────────────────────────────────────────────────────────────
def _float(val):
    try: return float(val) if val else 0.0
    except: return 0.0

def _int(val):
    try: return int(val) if val else 0
    except: return 0

def run_import():
    if not CSV_PATH.exists():
        print(f"Error: CSV not found at {CSV_PATH}")
        return

    client = MongoClient(MONGO_URI)
    db = client.flexmatch

    # Ensure we have a system owner user to 'own' these gyms
    owner = db.users.find_one({"email": SYSTEM_OWNER_EMAIL})
    if not owner:
        owner_id = db.users.insert_one({
            "email": SYSTEM_OWNER_EMAIL,
            "passwordHash": "INTERNAL_ONLY",
            "role": "GYM_OWNER",
            "firstName": "System",
            "lastName": "Import",
            "isVerified": True,
            "createdAt": datetime.now(timezone.utc)
        }).inserted_id
        print(f"Created system owner user _id={owner_id}")
    else:
        owner_id = owner["_id"]
        print(f"Using existing system owner _id={owner_id}")

    with open(CSV_PATH, mode='r', encoding='utf-8') as f:
        reader = csv.DictReader(f)
        rows = list(reader)

    print(f"Found {len(rows)} rows in CSV. Starting import...")

    ops = []
    for row in rows:
        name = row.get("name")
        lat = _float(row.get("google_lat"))
        lng = _float(row.get("google_lng"))

        if not name or (lat == 0 and lng == 0):
            continue

        # Basic data mapping
        gym_id_raw = row.get("place_id") or name
        
        # Parse photos
        raw_photos = row.get("photos_json")
        photos_list = []
        if raw_photos:
            try:
                pdata = json.loads(raw_photos)
                # Just take up to 3 photo URLs or placeholders
                for p in pdata[:3]:
                    if isinstance(p, dict) and p.get("url"):
                        photos_list.append(p["url"])
                    elif isinstance(p, str):
                        photos_list.append(p)
            except: pass

        rating = _float(row.get("google_rating"))
        if rating == 0: rating = 3.5 + (random.random() * 1.5)

        gym_data = {
            "gymOwnerId": owner_id,
            "name": name,
            "description": f"Professional fitness facility in {row.get('google_city', 'Tunisia')}. Phone: {row.get('google_phone')} Hours: {row.get('google_hours')}",
            "address": {
                "street": row.get("google_address"),
                "city": row.get("google_city", "Tunis"),
                "governorate": row.get("google_city", "Tunis"),
            },
            "location": {
                "type": "Point",
                "coordinates": [lng, lat]
            },
            "contact": {
                "phone": row.get("google_phone"),
                "website": row.get("google_website"),
                "googleMapsUrl": row.get("google_url")
            },
            "photos": photos_list,
            "rating": rating,
            "capacity": 50,
            "currentOccupancy": random.randint(5, 45),
            "isActive": True,
            "isImported": True,
            "updatedAt": datetime.now(timezone.utc)
        }

        # Use place_id or name as unique filter
        ops.append(UpdateOne({"name": name, "location.coordinates": [lng, lat]}, {"$set": gym_data}, upsert=True))

    if ops:
        res = db.gyms.bulk_write(ops, ordered=False)
        print(f"  batch: {res.upserted_count} inserted, {res.modified_count} updated")

    # ── Mockup Data Generation ────────────────────────────────────────────────
    print("\nRefreshing mockup services and time slots (14-day window)...")
    gyms = list(db.gyms.find({"isImported": True}))
    
    for gym in gyms:
        gym_id = gym["_id"]
        
        # Clear existing to ensure "different" prices and fresh slots
        db.services.delete_many({"gymId": gym_id})
        db.timeslots.delete_many({"gymId": gym_id})

        mock_services = [
            {
                "gymId": gym_id,
                "name": "Day Pass",
                "type": "individual",
                "description": "Full day access to all gym facilities and weights.",
                "price": random.randint(12, 22),
                "duration": 60,
                "maxParticipants": 10,
                "isActive": True,
                "createdAt": datetime.now(timezone.utc),
                "updatedAt": datetime.now(timezone.utc)
            },
            {
                "gymId": gym_id,
                "name": "Yoga Class",
                "type": "group",
                "description": "Morning flow yoga session for all levels.",
                "price": random.randint(25, 45),
                "duration": 45,
                "maxParticipants": 20,
                "isActive": True,
                "createdAt": datetime.now(timezone.utc),
                "updatedAt": datetime.now(timezone.utc)
            },
            {
                "gymId": gym_id,
                "name": "Personal Training",
                "type": "individual",
                "description": "1-on-1 session with a certified professional coach.",
                "price": random.randint(50, 95),
                "duration": 60,
                "maxParticipants": 1,
                "isActive": True,
                "createdAt": datetime.now(timezone.utc),
                "updatedAt": datetime.now(timezone.utc)
            }
        ]
        service_ids = db.services.insert_many(mock_services).inserted_ids
        
        # Add time slots for 14 days
        hours = [9, 12, 15, 18]
        now = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
        
        all_slots = []
        for day_offset in range(14):
            date = now + timedelta(days=day_offset)
            for sid in service_ids:
                service = db.services.find_one({"_id": sid})
                for h in hours:
                    all_slots.append({
                        "serviceId": sid,
                        "gymId": gym_id,
                        "date": date,
                        "startTime": f"{h:02d}:00",
                        "endTime": f"{(h+1):02d}:00",
                        "availableSpots": service["maxParticipants"],
                        "bookedSpots": 0,
                        "status": "ACTIVE",
                        "createdAt": datetime.now(timezone.utc),
                        "updatedAt": datetime.now(timezone.utc)
                    })
        
        if all_slots:
            db.timeslots.insert_many(all_slots)
        
    print("Done. All gyms now have varied pricing and 14 days of availability.")

if __name__ == "__main__":
    run_import()
