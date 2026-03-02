import urllib.request
import json

url = "https://g.tenor.com/v1/search?q=bench+press+exercise&key=LIVDSRZULELA&limit=1"
try:
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    db = json.loads(urllib.request.urlopen(req).read().decode())
    print("Tenor result:", db['results'][0]['media'][0]['gif']['url'])
except Exception as e:
    print("Tenor failed:", e)
