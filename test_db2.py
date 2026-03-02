import json
import urllib.request
import re

url = "https://raw.githubusercontent.com/XZE3N/ExerciseGifDownloader/main/ExerciseList.json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req) as response:
        db = json.loads(response.read().decode())

    print("Loaded", len(db), "exercises from XZE3N.")
    print(db[0].keys())
    print("First item DB name:", db[0].get('name'))
    print("First item GIF URL:", db[0].get('gifUrl'))
except Exception as e:
    print("Failed finding XZE3N db:", e)

url2 = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json"
# wait, yuhonas has `gifUrl` in the ExerciseDB forks? Let's check another fork
url3 = "https://raw.githubusercontent.com/wrkout/exercises.json/master/exercises.json"
req3 = urllib.request.Request(url3, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req3) as response:
        db3 = json.loads(response.read().decode())
    print("Loaded wrkout DB.")
    if len(db3) > 0:
        print(db3[0].keys())
        print(db3[0].get('gifUrl'))
except Exception as e:
    print("Failed wrkout db:", e)
