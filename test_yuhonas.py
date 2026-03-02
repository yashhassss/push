import json
import urllib.request

url = "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
try:
    with urllib.request.urlopen(req) as response:
        yuhonas_db = json.loads(response.read().decode())
    print("Loaded Yuhonas DB, size:", len(yuhonas_db))
except Exception as e:
    print("Error loading yuhonas:", e)
    yuhonas_db = []

def get_yuhonas_image(name):
    # try exact name match
    name_lower = name.lower().replace(" (barbell)", "").replace(" (dumbbell)", "").replace(" (cable)", "").replace(" (machine)", "")
    
    for item in yuhonas_db:
        db_name = item['name'].lower()
        if name_lower in db_name or db_name in name_lower:
            if item.get('images') and len(item['images']) > 0:
                # The images are paths, we need the raw url
                img_path = item['images'][0]
                return f"https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/{img_path}"
    return None

import json
with open("fp_found.json", "r") as f:
    found_map = json.load(f)

print("Mapping fallbacks...")
# Read COMMON_EXERCISES from test_brute.py
# Just a quick check for missing ones
missing = [k for k, v in found_map.items() if not v]
print("Missing count:", len(missing))
found_in_yuhonas = 0
for m in missing:
    img = get_yuhonas_image(m)
    if img:
        found_map[m] = img
        found_in_yuhonas += 1

print(f"Found {found_in_yuhonas} fallbacks in yuhonas db.")
with open("final_map.json", "w") as f:
    json.dump(found_map, f, indent=4)
