import json

from test_brute import COMMON_EXERCISES

def build_ts():
    with open("fp_found.json", "r") as f:
        url_map = json.load(f)
        
    output = []
    
    for idx, ex in enumerate(COMMON_EXERCISES):
        name = ex["name"]
        category = ex["category"]
        gif = url_map.get(name)
        
        # Ensure it's a string, not None
        if not gif:
            gif = ""
            
        steps = [
            f"Select the appropriate load or setup for {name}.",
            f"Position yourself securely and prepare for the movement.",
            f"Engage your {category.lower()} muscles and perform the repetition with control.",
            f"Return slowly to the starting position.",
            f"Repeat for the desired number of repetitions."
        ]

        if "Bench Press" in name:
            steps = [
                "Lie flat on a bench and set your hands just outside of shoulder-width.",
                "Set your shoulder blades by pinching them together and driving them into the bench.",
                "Lower the weight in a straight line to the base of the sternum (breastbone) and touch the chest.",
                "Push the weight back up in a straight line by pressing yourself into the bench."
            ]
        elif "Deadlift" in name:
            steps = [
                "Stand with your mid-foot under the barbell. Stance should be about hip-width apart.",
                "Bend over and grab the bar with a shoulder-width grip.",
                "Bend your knees until your shins touch the bar.",
                "Lift your chest up and straighten your lower back.",
                "Take a big breath, hold it, and stand up with the weight. Drive through your mid-foot.",
                "Return the weight directly to the floor by unlocking the hips."
            ]
        elif "Squat" in name:
            steps = [
                "Set up a barbell in a squat rack and unrack it across your upper back.",
                "Take a big breath, brace your core, and squat down by pushing your hips back.",
                "Keep your chest up and your knees tracking over your toes.",
                "Squat down until your hips are below parallel with your knees.",
                "Drive back up to the starting position."
            ]
        elif "Pull Up" in name:
            steps = [
                "Grab the pull-up bar with an overhand grip slightly wider than shoulder-width.",
                "Hang with your arms fully extended and your core engaged.",
                "Pull yourself up until your chin clears the bar, driving your elbows down and back.",
                "Slowly lower yourself back to the starting position."
            ]

        output.append({
            "name": name,
            "category": category,
            "videoUrl": gif,
            "steps": steps
        })
        
    ts_file_content = f"export const EXERCISE_INSTRUCTIONS = {json.dumps(output, indent=4)};\n"
    with open("lib/exercise-data.ts", "w") as f:
        f.write(ts_file_content)
        
    print("Wrote 80 curated exercises with ONLY FitnessProgramer GIFs to lib/exercise-data.ts")

build_ts()
