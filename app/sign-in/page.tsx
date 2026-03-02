import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import AuthComponent from "@/components/AuthComponent";

export default function SignInPage() {
    return (
        <div className="flex h-screen w-screen items-center justify-center bg-background p-4 flex-col">
            <div className="flex items-center mb-12 relative group">
                <img src="/push_logo.png" alt="Push Logo" className="relative w-48 object-contain drop-shadow-[0_0_25px_rgba(124,92,252,0.6)] mix-blend-screen hover:scale-105 transition-transform filter contrast-125" />
            </div>
            <div className="w-full max-w-sm">
                <AuthComponent />
            </div>
        </div>
    )
}
