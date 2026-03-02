import json
import urllib.request

url = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
with urllib.request.urlopen(req) as response:
    db = json.loads(response.read().decode())

print("Loaded", len(db), "exercises.")
print(db[0].keys())
print("First item DB name:", db[0].get('name'))
print("First item GIF URL:", db[0].get('gifUrl'))
