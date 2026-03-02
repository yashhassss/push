import urllib.request
from concurrent.futures import ThreadPoolExecutor
import json

COMMON_EXERCISES = [
    {"name": "Bench Press (Barbell)", "category": "Chest"},
    {"name": "Incline Bench Press (Barbell)", "category": "Chest"},
    {"name": "Decline Bench Press (Barbell)", "category": "Chest"},
    {"name": "Bench Press (Dumbbell)", "category": "Chest"},
    {"name": "Incline Bench Press (Dumbbell)", "category": "Chest"},
    {"name": "Decline Bench Press (Dumbbell)", "category": "Chest"},
    {"name": "Chest Fly (Cable)", "category": "Chest"},
    {"name": "Chest Fly (Dumbbell)", "category": "Chest"},
    {"name": "Pec Deck (Machine)", "category": "Chest"},
    {"name": "Push Up", "category": "Chest"},
    {"name": "Dips", "category": "Chest"},
    {"name": "Guillotine Press", "category": "Chest"},

    {"name": "Deadlift (Barbell)", "category": "Back"},
    {"name": "Rack Pull (Barbell)", "category": "Back"},
    {"name": "Pull Up", "category": "Back"},
    {"name": "Chin Up", "category": "Back"},
    {"name": "Lat Pulldown (Cable)", "category": "Back"},
    {"name": "Straight Arm Pulldown (Cable)", "category": "Back"},
    {"name": "Barbell Row", "category": "Back"},
    {"name": "Pendlay Row", "category": "Back"},
    {"name": "Seated Cable Row", "category": "Back"},
    {"name": "Dumbbell Row", "category": "Back"},
    {"name": "T-Bar Row", "category": "Back"},
    {"name": "Meadows Row", "category": "Back"},

    {"name": "Squat (Barbell)", "category": "Legs"},
    {"name": "Front Squat (Barbell)", "category": "Legs"},
    {"name": "Hack Squat (Machine)", "category": "Legs"},
    {"name": "Leg Press", "category": "Legs"},
    {"name": "Bulgarian Split Squat", "category": "Legs"},
    {"name": "Lunges (Dumbbell)", "category": "Legs"},
    {"name": "Leg Extension (Machine)", "category": "Legs"},
    {"name": "Goblet Squat", "category": "Legs"},
    {"name": "Romanian Deadlift (Barbell)", "category": "Legs"},
    {"name": "Romanian Deadlift (Dumbbell)", "category": "Legs"},
    {"name": "Stiff-Legged Deadlift", "category": "Legs"},
    {"name": "Good Morning (Barbell)", "category": "Legs"},
    {"name": "Leg Curl (Seated Machine)", "category": "Legs"},
    {"name": "Leg Curl (Prone Machine)", "category": "Legs"},
    {"name": "Hip Thrust (Barbell)", "category": "Legs"},
    {"name": "Glute Bridge", "category": "Legs"},
    {"name": "Standing Calf Raise", "category": "Legs"},
    {"name": "Seated Calf Raise", "category": "Legs"},
    {"name": "Donkey Calf Raise", "category": "Legs"},

    {"name": "Overhead Press (Barbell)", "category": "Shoulders"},
    {"name": "Overhead Press (Dumbbell)", "category": "Shoulders"},
    {"name": "Arnold Press (Dumbbell)", "category": "Shoulders"},
    {"name": "Lateral Raise (Dumbbell)", "category": "Shoulders"},
    {"name": "Lateral Raise (Cable)", "category": "Shoulders"},
    {"name": "Front Raise (Dumbbell)", "category": "Shoulders"},
    {"name": "Upright Row (Barbell)", "category": "Shoulders"},
    {"name": "Rear Delt Fly (Machine)", "category": "Shoulders"},
    {"name": "Rear Delt Fly (Dumbbell)", "category": "Shoulders"},
    {"name": "Face Pull (Cable)", "category": "Shoulders"},
    {"name": "Shrugs (Barbell)", "category": "Shoulders"},

    {"name": "Bicep Curl (Barbell)", "category": "Arms"},
    {"name": "Bicep Curl (Dumbbell)", "category": "Arms"},
    {"name": "Hammer Curl (Dumbbell)", "category": "Arms"},
    {"name": "Preacher Curl (EZ Bar)", "category": "Arms"},
    {"name": "Incline Bicep Curl (Dumbbell)", "category": "Arms"},
    {"name": "Spider Curl", "category": "Arms"},
    {"name": "Tricep Pushdown (Cable)", "category": "Arms"},
    {"name": "Overhead Tricep Extension (Dumbbell)", "category": "Arms"},
    {"name": "Skullcrusher (EZ Bar)", "category": "Arms"},
    {"name": "Close Grip Bench Press", "category": "Arms"},
    {"name": "Tricep Kickback (Dumbbell)", "category": "Arms"},
    {"name": "Wrist Curl", "category": "Arms"},
    {"name": "Reverse Wrist Curl", "category": "Arms"},
    {"name": "Farmers Walk", "category": "Arms"},

    {"name": "Crunch", "category": "Core"},
    {"name": "Cable Crunch", "category": "Core"},
    {"name": "Plank", "category": "Core"},
    {"name": "Hanging Leg Raise", "category": "Core"},
    {"name": "Russian Twist", "category": "Core"},
    {"name": "Ab Wheel Rollout", "category": "Core"},
    {"name": "Bicycle Crunch", "category": "Core"},

    {"name": "Treadmill Running", "category": "Cardio"},
    {"name": "Stationary Bike", "category": "Cardio"},
    {"name": "Rowing Machine", "category": "Cardio"},
    {"name": "Stairmaster", "category": "Cardio"},
    {"name": "Jump Rope", "category": "Cardio"}
]

MONTHS = ['2021/02', '2021/03', '2021/04', '2021/05', '2021/06', '2021/07', '2021/08', '2021/09', '2021/10', '2021/11', '2022/01', '2022/03', '2023/01', '2020/01', '2020/02', '2024/01', '2019/01', '2019/12']

def generate_slugs(name):
    # Name: "Bench Press (Barbell)"
    slugs = []
    base = name.replace("(", "").replace(")", "").replace("-", " ")
    parts = base.split()
    
    # 1. Exact match e.g. barbell-bench-press
    slugs.append("-".join(parts).lower())
    
    # 2. Swap equipment to back e.g. bench-press-barbell
    if len(parts) > 1 and parts[-1].lower() in ['barbell', 'dumbbell', 'cable', 'machine']:
        slugs.append("-".join([parts[-1]] + parts[:-1]).lower())
        slugs.append("-".join(parts[:-1]).lower())
    
    # 3. Base name without equipment
    # if "Cable" in name, etc.
    if "(" in name:
        just_name = name.split("(")[0].strip().replace(" ", "-").lower()
        slugs.append(just_name)
    
    # specific overrides
    if "Push Up" in name: slugs.extend(["push-up", "push-ups"])
    if "Pull Up" in name: slugs.extend(["pull-up", "pull-ups"])
    if "Squat" in name: slugs.extend(["barbell-squat", "squats", "squat"])
    if "Crunch" in name: slugs.extend(["machine-crunch", "crunch", "crunches"])
    if "Lat Pulldown" in name: slugs.extend(["lat-pulldown", "cable-lat-pulldown"])
    if "Bicycle Crunch" in name: slugs.extend(["bicycle-crunch"])
    if "Hammer Curl" in name: slugs.extend(["hammer-curl", "dumbbell-hammer-curl"])
    if "Tricep Pushdown" in name: slugs.extend(["triceps-pushdown", "cable-triceps-pushdown", "triceps-rope-pushdown", "cable-tricep-pushdown"])
    if "Overhead Tricep Extension" in name: slugs.extend(["dumbbell-triceps-extension", "seated-dumbbell-triceps-extension", "overhead-triceps-extension"])
    if "Skullcrusher" in name: slugs.extend(["skull-crusher", "barbell-skull-crusher", "ez-bar-skullcrusher"])
    if "Hack Squat" in name: slugs.extend(["machine-hack-squat", "hack-squat"])
    if "Leg Extension" in name: slugs.extend(["leg-extension", "machine-leg-extension"])
    if "Rom Dumbbell" in name: slugs.extend(["dumbbell-romanian-deadlift"])
    if "Guillotine" in name: slugs.extend(["guillotine-press"])
    if "Meadows Row" in name: slugs.extend(["meadows-row"])
    if "Rowing Machine" in name: slugs.extend(["rowing", "machine-row", "seated-rowing-machine"])
    if "Stairmaster" in name: slugs.extend(["stairmaster"])
    if "Chest Fly" in name: slugs.extend(["dumbbell-fly", "cable-fly", "machine-fly"])
    if "Dumbbell Row" in name: slugs.extend(["dumbbell-row", "single-arm-dumbbell-row", "one-arm-dumbbell-row"])

    return list(set(slugs))

def check_url(url):
    try:
        req = urllib.request.Request(url, method='HEAD', headers={'User-Agent': 'Mozilla/5.0'})
        res = urllib.request.urlopen(req, timeout=3)
        return url if res.status == 200 else None
    except Exception:
        return None

def find_gif(exercise):
    name = exercise["name"]
    slugs = generate_slugs(name)
    
    # Generate all possible URls
    urls_to_test = []
    for s in slugs:
        for m in MONTHS:
            urls_to_test.append(f"https://fitnessprogramer.com/wp-content/uploads/{m}/{s}.gif")
            urls_to_test.append(f"https://fitnessprogramer.com/wp-content/uploads/{m}/{s.title().replace(' ', '-')}.gif")
    
    # Test sequentially locally but use threads for the massive list
    # Actually wait, ThreadPool inside threadpool? No, we just test urls until one returns true
    with ThreadPoolExecutor(max_workers=10) as executor:
        for result in executor.map(check_url, urls_to_test):
            if result:
                return {"name": name, "gif": result}
    
    return {"name": name, "gif": None}
    
def main():
    print(f"Brute forcing {len(COMMON_EXERCISES)} exercises...")
    found_count = 0
    results_map = {}
    with ThreadPoolExecutor(max_workers=30) as executor:
        for r in executor.map(find_gif, COMMON_EXERCISES):
            if r["gif"]:
                print(f"FOUND: {r['name']} -> {r['gif']}")
                found_count += 1
            else:
                print(f"MISSING: {r['name']}")
            results_map[r["name"]] = r["gif"]
            
    print(f"\nFound {found_count}/{len(COMMON_EXERCISES)} distinct FitnessProgramer GIFs.")
    with open("fp_found.json", "w") as f:
        json.dump(results_map, f, indent=4)

if __name__ == "__main__":
    main()
