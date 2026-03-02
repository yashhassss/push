import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function WorkoutsHistoryPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/sign-in");
    }

    const { data: recentWorkouts } = await supabase
        .from("workouts")
        .select("*, sets(count)")
        .eq("user_id", user.id)
        .order("date", { ascending: false });

    return (
        <div className="space-y-6">
            <header className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Workouts</h1>
                    <p className="text-muted-foreground">Your complete workout history</p>
                </div>
                <Button className="font-bold shadow-sm" asChild>
                    <Link href="/workouts/new">
                        <Plus className="mr-2 w-4 h-4" /> Log Workout
                    </Link>
                </Button>
            </header>

            <div className="space-y-4">
                {recentWorkouts && recentWorkouts.length > 0 ? (
                    recentWorkouts.map((workout) => (
                        <Card key={workout.id} className="hover:border-primary transition-colors cursor-pointer">
                            <CardHeader className="p-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <CardTitle className="text-lg">{workout.name || "Evening Workout"}</CardTitle>
                                        <CardDescription>
                                            {new Date(workout.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                                        </CardDescription>
                                    </div>
                                    <div className="text-right">
                                        <span className="font-semibold px-3 py-1 bg-muted/50 rounded-full text-sm">{workout.sets?.[0]?.count || 0} Sets</span>
                                    </div>
                                </div>
                            </CardHeader>
                        </Card>
                    ))
                ) : (
                    <div className="text-center py-20 px-4 border border-dashed rounded-xl border-border">
                        <p className="text-muted-foreground mb-6">You haven't logged any workouts yet.</p>
                        <Button className="bg-primary text-primary-foreground font-bold" asChild>
                            <Link href="/workouts/new">
                                Log your first workout
                            </Link>
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
