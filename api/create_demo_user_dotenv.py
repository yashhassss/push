import os
from dotenv import load_dotenv
load_dotenv(".env.local")
from supabase import create_client

url = os.environ.get("NEXT_PUBLIC_SUPABASE_URL")
key = os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")

supabase = create_client(url, key)

res = supabase.auth.sign_up({
    "email": "demo@example.com",
    "password": "password123",
    "options": {
        "data": {
            "user_name": "Demo User"
        }
    }
})

print("Signup response:", res)
