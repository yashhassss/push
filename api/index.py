from fastapi import FastAPI, Request, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from supabase import create_client, Client
import os
from pydantic import BaseModel, Field
from typing import Optional, List, Any

limiter = Limiter(key_func=get_remote_address)

# Vercel needs the app explicitly named for the serverless function export
app = FastAPI(title="Workout Tracker API")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Since it's on Vercel same-domain, this is fine or restrict to NEXT_PUBLIC_SITE_URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

url: str = os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "")
key: str = os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY", "")

# In serverless functions, we should ideally instantiate per-request or ensure thread safety,
# but for Vercel functions a global is often okay since instances are spun up per request.
supabase: Client = create_client(url, key)

# Helper to verify auth
def verify_auth(authorization: str = Header(None)):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing or invalid Authorization header")
    
    token = authorization.split(" ")[1]
    
    try:
        # Verify the JWT and get the user
        user = supabase.auth.get_user(token)
        if not user:
            raise HTTPException(status_code=401, detail="Invalid token")
        return user.user
    except Exception as e:
        raise HTTPException(status_code=401, detail=str(e))

@app.get("/api/health")
@limiter.limit("10/minute")
def health_check(request: Request):
    return {"status": "ok", "message": "FastAPI is running on Vercel!"}

# --- WORKOUTS ---

class SetCreate(BaseModel):
    exercise_id: str = Field(..., description="UUID of the exercise")
    reps: int = Field(..., ge=0, le=1000)
    weight: float = Field(..., ge=0, le=5000)
    rpe: Optional[float] = Field(None, ge=0, le=10)
    set_type: Optional[str] = Field("regular", pattern="^(warmup|drop|failure|regular)$")
    notes: Optional[str] = Field(None, max_length=500)

class WorkoutCreate(BaseModel):
    name: Optional[str] = Field(None, max_length=150)
    notes: Optional[str] = Field(None, max_length=1000)
    sets: List[SetCreate] = Field(default_factory=list, max_length=100)

@app.post("/api/workouts")
@limiter.limit("20/minute")
def create_workout(request: Request, workout: WorkoutCreate, user = Depends(verify_auth)):
    # 1. Create Workout
    workout_resp = supabase.table("workouts").insert({
        "user_id": user.id,
        "name": workout.name,
        "notes": workout.notes
    }).execute()
    
    new_workout = workout_resp.data[0]
    workout_id = new_workout["id"]
    
    # 2. Create Sets
    sets_data = []
    for i, s in enumerate(workout.sets):
        sets_data.append({
            "workout_id": workout_id,
            "exercise_id": s.exercise_id,
            "set_num": i + 1,
            "reps": s.reps,
            "weight": s.weight,
            "rpe": s.rpe,
            "set_type": s.set_type,
            "notes": s.notes
        })
    
    if sets_data:
        supabase.table("sets").insert(sets_data).execute()
        
    return {"success": True, "workout": new_workout}

@app.get("/api/workouts")
@limiter.limit("60/minute")
def get_workouts(request: Request, user = Depends(verify_auth)):
    workouts = supabase.table("workouts").select("*, sets(*)").eq("user_id", user.id).order("date", desc=True).execute()
    return workouts.data

# --- EXERCISES ---

@app.get("/api/exercises")
@limiter.limit("60/minute")
def get_exercises(request: Request, user = Depends(verify_auth)):
    # Logic to get global exercises (user_id is None) OR user's custom exercises
    # The RLS policy handles this, so we just select
    res = supabase.table("exercises").select("*").execute()
    return res.data

class ExerciseCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    muscle_groups: Optional[List[str]] = Field(default_factory=list, max_length=20)
    video_url: Optional[str] = Field(None, max_length=500)

@app.post("/api/exercises")
@limiter.limit("20/minute")
def create_exercise(request: Request, ex: ExerciseCreate, user = Depends(verify_auth)):
    res = supabase.table("exercises").insert({
        "user_id": user.id,
        "name": ex.name,
        "muscle_groups": ex.muscle_groups,
        "video_url": ex.video_url
    }).execute()
    return res.data[0]
