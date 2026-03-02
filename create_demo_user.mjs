import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

const supabase = createClient(url, key)

async function createDemo() {
    const { data, error } = await supabase.auth.signUp({
        email: 'yashas.demo@workouttracker.app',
        password: 'password123',
        options: {
            data: {
                user_name: 'Demo User'
            }
        }
    })

    if (error) {
        console.error("Error formatting demo user:", error)
    } else {
        console.log("Signup complete:", data.user ? data.user.id : "No user returned")
    }
}

createDemo()
