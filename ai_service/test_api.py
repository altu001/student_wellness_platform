import urllib.request
import json

url = 'http://127.0.0.1:8000/analyze'

# A sample student with low sleep and focus, and high screen time
data = {
    "student_id": "STU-1234",
    "department": "Engineering",
    "year": "Junior",
    "recent_logs": [
        {"sleep_hours": 4.5, "focus_score": 40.0, "screen_time": 9.0, "emotional_state": "Stressed"},
        {"sleep_hours": 4.0, "focus_score": 45.0, "screen_time": 8.5, "emotional_state": "Tired"}
    ]
}

req = urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), headers={'Content-Type': 'application/json'})

try:
    with urllib.request.urlopen(req) as response:
        result = json.loads(response.read().decode('utf-8'))
        print("Success! Response:")
        print(json.dumps(result, indent=2))
except Exception as e:
    print(f"Error: {e}")
