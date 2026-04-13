from pymongo import MongoClient

client = MongoClient('mongodb://localhost:27017')
db = client['flexmatch']

gym = db.gyms.find_one()
if gym:
    print(f'Gym ID: {gym["_id"]}')
    print(f'Gym Name: {gym["name"]}')
else:
    print('No gyms found')

client.close()