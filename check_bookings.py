from pymongo import MongoClient
from bson import ObjectId

client = MongoClient('mongodb://localhost:27017')
db = client['flexmatch']

# Check gym ID
gym = db.gyms.find_one({'_id': ObjectId('69a1f8aa10090ae7ca64a820')})
print(f'Gym found: {gym is not None}')

# Check bookings with ObjectId
bookings = list(db.bookings.find({'gymId': ObjectId('69a1f8aa10090ae7ca64a820')}, {'status': 1}).limit(3))
print(f'Bookings found: {len(bookings)}')
for b in bookings:
    print(f'  Status: {b["status"]}')

client.close()