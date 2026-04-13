from pymongo import MongoClient

client = MongoClient('mongodb://localhost:27017')
db = client['flexmatch']

print('Database contents:')
collections = ['users', 'gyms', 'services', 'timeslots', 'bookings', 'payments']
for coll in collections:
    count = db[coll].count_documents({})
    print(f'  {coll}: {count} documents')

print()
print('Sample gym owner:')
gym_owner = db.users.find_one({'role': 'GYM_OWNER'})
if gym_owner:
    print(f'  Name: {gym_owner["firstName"]} {gym_owner["lastName"]}')
    print(f'  Email: {gym_owner["email"]}')
    print(f'  Gym ID: {gym_owner.get("gymId")}')

print()
print('Sample booking:')
booking = db.bookings.find_one()
if booking:
    print(f'  ID: {booking["_id"]}')
    print(f'  Status: {booking["status"]}')

client.close()