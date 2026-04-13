import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime, timedelta
from dotenv import load_dotenv
import random
import os
from bson import ObjectId

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/flexmatch_test")

# ── Tunisian Data ──
TUNISIAN_CITIES = ["Tunis", "Sfax", "Sousse", "Bizerte", "Nabeul", "Monastir", "Gabès", "Le Kef"]

GYM_NAMES = [
    "FitZone Tunis", "Power House Sfax", "Elite Fitness Sousse",
    "Gold's Gym Tunis", "Iron Paradise Bizerte", "FitLife Nabeul",
    "Champion Gym Monastir", "ProFit Tunis", "Muscle Factory Sfax",
    "Olympia Fitness Sousse", "Victory Gym Tunis", "Strong Nation Gabès",
    "Golden Gym Le Kef", "Oxygen Gym Le Kef", "Sicca Fitness Le Kef"
]

SERVICE_TYPES = ["CLASS", "PERSONAL_TRAINING", "MEMBERSHIP", "EQUIPMENT_RENTAL"]

SERVICES = [
    {"name": "Morning Yoga", "type": "CLASS", "price": 15, "duration": 60, "maxParticipants": 20},
    {"name": "CrossFit", "type": "CLASS", "price": 25, "duration": 60, "maxParticipants": 15},
    {"name": "Zumba", "type": "CLASS", "price": 20, "duration": 45, "maxParticipants": 25},
    {"name": "Boxing", "type": "CLASS", "price": 30, "duration": 60, "maxParticipants": 12},
    {"name": "Pilates", "type": "CLASS", "price": 20, "duration": 50, "maxParticipants": 15},
    {"name": "Personal Training", "type": "PERSONAL_TRAINING", "price": 60, "duration": 60, "maxParticipants": 1},
    {"name": "Monthly Membership", "type": "MEMBERSHIP", "price": 80, "duration": 30, "maxParticipants": 1},
    {"name": "Spinning", "type": "CLASS", "price": 20, "duration": 45, "maxParticipants": 20},
    {"name": "Strength Training", "type": "CLASS", "price": 25, "duration": 60, "maxParticipants": 10},
]

SICCA_SERVICES = [
    {"name": "Morning Yoga", "type": "CLASS", "price": 15, "duration": 60, "maxParticipants": 20},
    {"name": "CrossFit", "type": "CLASS", "price": 25, "duration": 60, "maxParticipants": 15},
    {"name": "Zumba", "type": "CLASS", "price": 20, "duration": 45, "maxParticipants": 25},
    {"name": "Boxing", "type": "CLASS", "price": 30, "duration": 60, "maxParticipants": 12},
    {"name": "Personal Training", "type": "PERSONAL_TRAINING", "price": 60, "duration": 60, "maxParticipants": 1},
    {"name": "Monthly Membership", "type": "MEMBERSHIP", "price": 80, "duration": 30, "maxParticipants": 1},
    {"name": "Swimming", "type": "CLASS", "price": 35, "duration": 60, "maxParticipants": 15},
    {"name": "Aqua Aerobics", "type": "CLASS", "price": 25, "duration": 45, "maxParticipants": 12},
]

FITNESS_GOALS = [
    "Lose weight", "Build muscle", "Improve endurance",
    "Stay fit", "Train for competition", "Stress relief", "Flexibility"
]

FIRST_NAMES = [
    "Mohamed", "Ahmed", "Ali", "Omar", "Youssef", "Khalil", "Amine",
    "Fatma", "Mariem", "Salma", "Nour", "Ines", "Yasmine", "Rania",
    "Sarra", "Hana", "Leila", "Amal", "Rim", "Dorra"
]

LAST_NAMES = [
    "Ben Ali", "Trabelsi", "Gharbi", "Mansouri", "Chaabane", "Riahi",
    "Belhaj", "Hamdi", "Makhlouf", "Jebali", "Karoui", "Sfaxi",
    "Bouazizi", "Tlili", "Zouari"
]

CITY_COORDINATES = {
    "Tunis":    [10.1815, 36.8065],
    "Sfax":     [10.7600, 34.7400],
    "Sousse":   [10.6400, 35.8300],
    "Bizerte":  [9.8700,  37.2700],
    "Nabeul":   [10.7300, 36.4500],
    "Monastir": [10.8300, 35.7700],
    "Gabès":    [10.0980, 33.8800],
    "Le Kef":   [8.7046,  36.1822],
}

PEAK_HOURS = {
    "morning": [6, 7, 8, 9],
    "lunch":   [12, 13],
    "evening": [17, 18, 19, 20, 21],
    "off":     [10, 11, 14, 15, 16, 22, 23],
}

KEF_GYMS = ["Golden Gym Le Kef", "Oxygen Gym Le Kef", "Sicca Fitness Le Kef"]

def random_name():
    return random.choice(FIRST_NAMES), random.choice(LAST_NAMES)

def random_coordinates(city):
    base = CITY_COORDINATES[city]
    return [
        round(base[0] + random.uniform(-0.05, 0.05), 6),
        round(base[1] + random.uniform(-0.05, 0.05), 6),
    ]

def random_date_in_past(days=180):
    return datetime.now() - timedelta(days=random.randint(0, days))

def get_peak_weight(hour):
    if hour in PEAK_HOURS["morning"]: return 0.25
    if hour in PEAK_HOURS["lunch"]:   return 0.10
    if hour in PEAK_HOURS["evening"]: return 0.55
    return 0.10

async def seed():
    client = AsyncIOMotorClient(MONGO_URI)
    db = client.get_default_database()

    print("🗑️  Clearing existing test data...")
    await db.users.delete_many({"isSeedData": True})
    await db.gyms.delete_many({"isSeedData": True})
    await db.services.delete_many({"isSeedData": True})
    await db.timeslots.delete_many({"isSeedData": True})
    await db.bookings.delete_many({"isSeedData": True})
    await db.payments.delete_many({"isSeedData": True})

    # ── Create Gym Owners ──
    print("👤 Creating gym owners...")
    gym_owner_ids = []
    for i in range(15):
        first, last = random_name()
        owner_id = ObjectId()
        await db.users.insert_one({
            "_id": owner_id,
            "email": f"gymowner{i+1}@flexmatch.tn",
            "passwordHash": "$2b$12$placeholder",
            "role": "GYM_OWNER",
            "isVerified": True,
            "isActive": True,
            "firstName": first,
            "lastName": last,
            "isSeedData": True,
            "createdAt": datetime.now(),
            "updatedAt": datetime.now(),
        })
        gym_owner_ids.append(owner_id)

    # ── Create Gyms ──
    print("🏋️  Creating gyms...")
    gym_ids = []
    gym_service_map = {}

    for i, name in enumerate(GYM_NAMES):
        if name in KEF_GYMS:
            city = "Le Kef"
        else:
            city = random.choice([c for c in TUNISIAN_CITIES if c != "Le Kef"])

        coords = random_coordinates(city)
        capacity = random.randint(20, 100)
        gym_id = ObjectId()

        description = (
            "Popular gym near ISI Kef — trusted by students"
            if name in KEF_GYMS and name != "Sicca Fitness Le Kef"
            else "Premium fitness center with swimming pool in Le Kef"
            if name == "Sicca Fitness Le Kef"
            else f"Premium fitness center in {city}"
        )

        await db.gyms.insert_one({
            "_id": gym_id,
            "gymOwnerId": gym_owner_ids[i],
            "name": name,
            "description": description,
            "address": {
                "street": f"{random.randint(1, 200)} Avenue {random.choice(['Habib Bourguiba', 'de la Liberté', 'du 7 Novembre'])}",
                "city": city,
                "postalCode": str(random.randint(1000, 9000)),
            },
            "location": {
                "type": "Point",
                "coordinates": coords,
            },
            "capacity": capacity,
            "currentOccupancy": random.randint(0, capacity // 2),
            "rating": round(random.uniform(3.5, 5.0) if name in KEF_GYMS else random.uniform(3.0, 5.0), 1),
            "isActive": True,
            "isSeedData": True,
            "createdAt": datetime.now(),
            "updatedAt": datetime.now(),
        })
        gym_ids.append(gym_id)
        gym_service_map[gym_id] = []

    # ── Create Services ──
    print("🎯 Creating services...")
    service_ids = []
    for i, gym_id in enumerate(gym_ids):
        # Sicca Fitness gets swimming services
        if GYM_NAMES[i] == "Sicca Fitness Le Kef":
            selected = SICCA_SERVICES
        else:
            selected = random.sample(SERVICES, random.randint(3, 6))

        for svc in selected:
            service_id = ObjectId()
            await db.services.insert_one({
                "_id": service_id,
                "gymId": gym_id,
                "name": svc["name"],
                "type": svc["type"],
                "price": svc["price"],
                "duration": svc["duration"],
                "maxParticipants": svc["maxParticipants"],
                "isActive": True,
                "isSeedData": True,
                "createdAt": datetime.now(),
                "updatedAt": datetime.now(),
            })
            service_ids.append(service_id)
            gym_service_map[gym_id].append({"id": service_id, **svc})

    # ── Create Clients ──
    print("👥 Creating 100 clients...")
    client_ids = []
    for i in range(100):
        first, last = random_name()
        client_id = ObjectId()
        await db.users.insert_one({
            "_id": client_id,
            "email": f"client{i+1}@flexmatch.tn",
            "passwordHash": "$2b$12$placeholder",
            "role": "CLIENT",
            "isVerified": True,
            "isActive": True,
            "firstName": first,
            "lastName": last,
            "weight": random.randint(50, 110),
            "height": random.randint(155, 195),
            "fitnessGoals": random.choice(FITNESS_GOALS),
            "isSeedData": True,
            "createdAt": random_date_in_past(180),
            "updatedAt": datetime.now(),
        })
        client_ids.append(client_id)

    # ── Create TimeSlots + Bookings ──
    print("📅 Creating timeslots and bookings...")
    booking_count = 0

    for gym_id in gym_ids:
        services = gym_service_map[gym_id]
        if not services:
            continue

        # Create memberships first (longer-term bookings)
        membership_services = [s for s in services if s["type"] == "MEMBERSHIP"]
        if membership_services:
            # Each gym gets some membership clients
            membership_clients = random.sample(client_ids, random.randint(5, 15))
            for client_id in membership_clients:
                membership = random.choice(membership_services)
                # Create membership booking for 1-3 months
                membership_months = random.randint(1, 3)
                start_date = random_date_in_past(90)
                end_date = start_date + timedelta(days=30 * membership_months)

                booking_id = ObjectId()
                await db.bookings.insert_one({
                    "_id": booking_id,
                    "clientId": client_id,
                    "gymId": gym_id,
                    "serviceId": membership["id"],
                    "status": "COMPLETED",
                    "paymentStatus": "PAID",
                    "totalPrice": membership["price"] * membership_months,
                    "startDate": start_date,
                    "endDate": end_date,
                    "membershipMonths": membership_months,
                    "isSeedData": True,
                    "createdAt": start_date,
                    "updatedAt": start_date,
                })

                # Create payment for membership
                await db.payments.insert_one({
                    "bookingId": booking_id,
                    "clientId": client_id,
                    "gymId": gym_id,
                    "amount": membership["price"] * membership_months,
                    "currency": "DT",
                    "status": "PAID",
                    "method": random.choice(["CASH", "STRIPE"]),
                    "paidAt": start_date,
                    "isSeedData": True,
                    "createdAt": start_date,
                    "updatedAt": start_date,
                })
                booking_count += 1

        # Create class bookings (individual sessions)
        class_services = [s for s in services if s["type"] in ["CLASS", "PERSONAL_TRAINING"]]
        if class_services:
            for day_offset in range(90):  # Last 3 months for classes
                date = datetime.now() - timedelta(days=day_offset)

                for hour in range(6, 23):
                    if random.random() > 0.4:  # Less frequent class bookings
                        continue

                    service = random.choice(class_services)
                    slot_id = ObjectId()

                    peak_weight = get_peak_weight(hour)
                    booked = int(service["maxParticipants"] * peak_weight * random.uniform(0.3, 0.8))
                    booked = min(booked, service["maxParticipants"])

                    await db.timeslots.insert_one({
                        "_id": slot_id,
                        "serviceId": service["id"],
                        "gymId": gym_id,
                        "date": date.replace(hour=hour, minute=0, second=0),
                        "startTime": f"{hour:02d}:00",
                        "endTime": f"{(hour+1):02d}:00",
                        "availableSpots": service["maxParticipants"],
                        "bookedSpots": booked,
                        "isSeedData": True,
                        "createdAt": datetime.now(),
                        "updatedAt": datetime.now(),
                    })

                    bookers = random.sample(client_ids, min(booked, len(client_ids)))
                    for client_id in bookers:
                        booking_id = ObjectId()
                        status = random.choices(
                            ["COMPLETED", "CONFIRMED", "CANCELLED"],
                            weights=[0.7, 0.2, 0.1]
                        )[0]
                        payment_status = "PAID" if status == "COMPLETED" else "UNPAID"

                        await db.bookings.insert_one({
                            "_id": booking_id,
                            "clientId": client_id,
                            "gymId": gym_id,
                            "serviceId": service["id"],
                            "slotId": slot_id,
                            "status": status,
                            "paymentStatus": payment_status,
                            "totalPrice": service["price"],
                            "isSeedData": True,
                            "createdAt": date.replace(hour=hour),
                            "updatedAt": date.replace(hour=hour),
                        })

                        if payment_status == "PAID":
                            await db.payments.insert_one({
                                "bookingId": booking_id,
                                "clientId": client_id,
                                "gymId": gym_id,
                                "amount": service["price"],
                                "currency": "DT",
                                "status": "PAID",
                                "method": random.choice(["CASH", "STRIPE"]),
                                "paidAt": date.replace(hour=hour),
                                "isSeedData": True,
                                "createdAt": date.replace(hour=hour),
                                "updatedAt": date.replace(hour=hour),
                            })
                            booking_count += 1

    print(f"✅ Seed complete!")
    print(f"   👤 15 gym owners")
    print(f"   🏋️  15 gyms across Tunisia (including Le Kef!)")
    print(f"   🏊 Sicca Fitness Le Kef has swimming pool services")
    print(f"   🎯 {len(service_ids)} services")
    print(f"   👥 100 clients")
    print(f"   � ~{booking_count} bookings (memberships + classes)")
    print(f"   📅 Memberships: 1-3 months duration")
    print(f"   🏃 Classes: Individual sessions over 3 months")

    client.close()

if __name__ == "__main__":
    asyncio.run(seed())