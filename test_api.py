import urllib.request
import json

# Login as gym owner
login_data = {
    "email": "gymowner1@flexmatch.tn",
    "password": "GymOwner123!"
}

try:
    # Login
    login_data_json = json.dumps(login_data).encode('utf-8')
    login_request = urllib.request.Request(
        'http://localhost:5000/api/auth/login',
        data=login_data_json,
        headers={'Content-Type': 'application/json'}
    )

    with urllib.request.urlopen(login_request) as response:
        login_result = json.loads(response.read().decode('utf-8'))
        token = login_result['token']
        print("✅ Login successful")
        print(f"Token: {token[:50]}...")

        # Test gym bookings endpoint
        bookings_request = urllib.request.Request(
            'http://localhost:5000/api/bookings/gym-bookings',
            headers={'Authorization': f'Bearer {token}'}
        )

        with urllib.request.urlopen(bookings_request) as bookings_response:
            bookings_data = json.loads(bookings_response.read().decode('utf-8'))
            print(f"✅ Gym bookings: {bookings_data['count']} bookings found")
            if bookings_data['count'] > 0:
                print(f"Sample booking: {bookings_data['bookings'][0]['_id']} - {bookings_data['bookings'][0]['status']}")

        # Test gym payment history endpoint
        payments_request = urllib.request.Request(
            'http://localhost:5000/api/bookings/gym-payment-history',
            headers={'Authorization': f'Bearer {token}'}
        )

        with urllib.request.urlopen(payments_request) as payments_response:
            payments_data = json.loads(payments_response.read().decode('utf-8'))
            print(f"✅ Gym payment history: {payments_data['count']} payments found")

except Exception as e:
    print(f"❌ Error: {e}")