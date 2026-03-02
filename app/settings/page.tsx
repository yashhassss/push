"use client"

import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { createClient } from "@/utils/supabase/client"
import { useRouter } from "next/navigation"

export default function SettingsPage() {
    const supabase = createClient()
    const router = useRouter()

    const handleSignOut = async () => {
        await supabase.auth.signOut()
        router.push("/sign-in")
    }

    return (
        <div className="space-y-6 max-w-2xl mx-auto">
            <header className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Settings</h1>
                <p className="text-muted-foreground">Manage your app preferences</p>
            </header>

            <Card>
                <CardHeader>
                    <CardTitle>Unit Preferences</CardTitle>
                    <CardDescription>Choose how weights and measurements are displayed.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="weight-unit" className="text-base">Use Kilograms (kg)</Label>
                        <Switch id="weight-unit" defaultChecked />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Workout Preferences</CardTitle>
                    <CardDescription>Customize your logging experience.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label htmlFor="rest-timer" className="text-base">Automatic Rest Timer</Label>
                            <p className="text-sm text-muted-foreground">Start the timer automatically when a set is completed.</p>
                        </div>
                        <Switch id="rest-timer" defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                            <Label htmlFor="warmup-calc" className="text-base">Warm-up Calculator</Label>
                            <p className="text-sm text-muted-foreground">Enable quick warm-up generation based on working weight.</p>
                        </div>
                        <Switch id="warmup-calc" defaultChecked />
                    </div>
                </CardContent>
            </Card>

            <Card className="border-destructive/50">
                <CardHeader>
                    <CardTitle className="text-destructive">Account Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Button variant="outline" className="w-full justify-start text-foreground bg-secondary/20 border-border" onClick={handleSignOut}>
                        Sign Out
                    </Button>
                </CardContent>
            </Card>
        </div>
    )
}
