import urllib.request

url = "https://fitnessprogramer.com/wp-content/uploads/2021/02/Barbell-Bench-Press.gif"
try:
    req = urllib.request.Request(url, method='HEAD', headers={'User-Agent': 'Mozilla/5.0'})
    print("Checking...")
    res = urllib.request.urlopen(req, timeout=5)
    print("Status:", res.status)
except Exception as e:
    print("Error:", e)
