import urllib.request
import zipfile
import io
import json

url = "https://github.com/n1snt/gym-exercises-json/archive/refs/heads/main.zip"
print("Downloading...")
try:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    response = urllib.request.urlopen(req)
    z = zipfile.ZipFile(io.BytesIO(response.read()))
    
    with z.open('gym-exercises-json-main/exercises.json') as f:
        db = json.loads(f.read().decode())
    
    print(f"Success! Loaded {len(db)} exercises from n1snt ExerciseDB.")
    print("Keys:", db[0].keys())
    print("First GIF:", db[0].get('gifUrl'))
except Exception as e:
    print("Error:", e)
