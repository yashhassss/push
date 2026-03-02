import urllib.request
import json
import time

def get_tenor_gif(query):
    # Add explicit fitness keywords to avoid memes
    url = "https://g.tenor.com/v1/search?q=" + urllib.parse.quote(query + " exercise form workout") + "&key=LIVDSRZULELA&limit=1"
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        res = json.loads(urllib.request.urlopen(req).read().decode())
        if res['results']:
            return res['results'][0]['media'][0]['gif']['url']
    except Exception as e:
        pass
    return None

print("Squat:", get_tenor_gif("Squat Barbell"))
print("Deadlift:", get_tenor_gif("Deadlift Barbell"))
print("Bicep Curl:", get_tenor_gif("Bicep Curl Dumbbell"))
