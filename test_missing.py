import json
import urllib.request
import urllib.parse
import time

with open("final_map.json", "r") as f:
    found_map = json.load(f)

missing = [k for k, v in found_map.items() if not v]
print("Still completely missing:", missing)

def get_safe_tenor_gif(query):
    # 'exercise tutorial form' usually avoids memes entirely
    url = "https://g.tenor.com/v1/search?q=" + urllib.parse.quote(query + " exercise form tutorial") + "&key=LIVDSRZULELA&limit=3&media_filter=minimal"
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        res = json.loads(urllib.request.urlopen(req).read().decode())
        if res.get('results'):
            return res['results'][0]['media'][0]['gif']['url']
    except Exception as e:
        pass
    return None

for m in missing:
    search_term = m.replace(" (Barbell)", "").replace(" (Dumbbell)", "").replace(" (Cable)", "")
    gif = get_safe_tenor_gif(search_term)
    if gif:
        found_map[m] = gif
    else:
        # Absolute fallback: Just use a generic placeholder icon (not a wrong exercise!)
        found_map[m] = "https://ui-avatars.com/api/?name=" + urllib.parse.quote(m) + "&background=000&color=fff&size=512"

with open("final_map_complete.json", "w") as f:
    json.dump(found_map, f, indent=4)

print("Finished bridging the remaining gap with safe Tenor matches and placeholders.")
