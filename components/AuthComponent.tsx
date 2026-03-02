"use client";

import { Auth } from "@supabase/auth-ui-react";
import { ThemeSupa } from "@supabase/auth-ui-shared";
import { createClient } from "@/utils/supabase/client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AuthComponent() {
    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (event, session) => {
                if (event === "SIGNED_IN") {
                    router.push("/");
                    router.refresh();
                }
            }
        );

        return () => subscription.unsubscribe();
    }, [supabase, router]);

    return (
        <div className="bg-card border border-border p-6 rounded-2xl shadow-xl w-full">
            <h2 className="text-2xl font-semibold text-center mb-6">Welcome back</h2>
            <Auth
                supabaseClient={supabase}
                appearance={{
                    theme: ThemeSupa,
                    variables: {
                        default: {
                            colors: {
                                brand: 'var(--primary)',
                                brandAccent: 'var(--primary)',
                                brandButtonText: 'white',
                            },
                        },
                    },
                    className: {
                        button: 'rounded-lg border-2',
                        input: 'bg-input border-border text-foreground rounded-lg',
                        label: 'text-muted-foreground',
                    }
                }}
                theme="dark"
                providers={[]} // Email only
            />
        </div>
    );
}
