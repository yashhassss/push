import urllib.request
import urllib.parse
import re

def get_fitnessprogramer_gif(query):
    try:
        search_url = "https://fitnessprogramer.com/?s=" + urllib.parse.quote(query)
        req = urllib.request.Request(search_url, headers={'User-Agent': 'Mozilla/5.0'})
        res = urllib.request.urlopen(req).read().decode('utf-8')
        
        # Find the first post link in search results
        match = re.search(r'href="(https://fitnessprogramer\.com/exercise/[^"]+)"', res)
        if match:
            post_url = match.group(1)
            # Now fetch the post to get the gif
            post_req = urllib.request.Request(post_url, headers={'User-Agent': 'Mozilla/5.0'})
            post_res = urllib.request.urlopen(post_req).read().decode('utf-8')
            
            gif_match = re.search(r'src="(https://fitnessprogramer\.com/wp-content/uploads/[^"]+\.gif)"', post_res)
            if gif_match:
                return gif_match.group(1)
    except Exception as e:
        print("Error fetching", query, e)
    return None

print("Bench Press:", get_fitnessprogramer_gif("Bench Press"))
print("Deadlift:", get_fitnessprogramer_gif("Deadlift"))
