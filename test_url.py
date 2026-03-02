import urllib.request
import urllib.error

def check_url(url):
    try:
        req = urllib.request.Request(url, method='HEAD', headers={'User-Agent': 'Mozilla/5.0'})
        resp = urllib.request.urlopen(req)
        return resp.status == 200
    except urllib.error.URLError:
        return False

print(check_url("https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Bench-Press.gif"))
print(check_url("https://fitnessprogramer.com/wp-content/uploads/2021/02/Chest-Fly.gif"))
