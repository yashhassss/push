import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Activity, Dumbbell, TrendingUp } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function ProgressPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        return redirect("/sign-in");
    }

    // Fetch all workouts to calculate stats
    const { data: workouts } = await supabase
        .from("workouts")
        .select("id, date, sets(weight, reps, exercises(name))")
        .eq("user_id", user.id)
        .order("date", { ascending: false });

    const exerciseMaxes: Record<string, { name: string; weight: number }> = {};
    let totalVolume = 0;

    // Group workouts by date (YYYY-MM) for a simple consistency view
    const workoutCountsByMonth: Record<string, number> = {};

    if (workouts) {
        workouts.forEach((w) => {
            const dateStr = new Date(w.date).toLocaleString('default', { month: 'short', year: 'numeric' });
            workoutCountsByMonth[dateStr] = (workoutCountsByMonth[dateStr] || 0) + 1;

            w.sets?.forEach((s: any) => {
                totalVolume += (s.weight || 0) * (s.reps || 0);

                const exName = s.exercises?.name;
                if (exName && s.weight) {
                    if (!exerciseMaxes[exName] || s.weight > exerciseMaxes[exName].weight) {
                        exerciseMaxes[exName] = { name: exName, weight: s.weight };
                    }
                }
            });
        });
    }

    const topExercises = Object.values(exerciseMaxes)
        .sort((a, b) => b.weight - a.weight)
        .slice(0, 10);

    const lifetimeWorkouts = workouts?.length || 0;

    return (
        <div className="space-y-6">
            <header className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight text-foreground">Progress</h1>
                <p className="text-muted-foreground">Track your metrics and volume over time</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="col-span-1 md:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center text-lg">
                            <Activity className="w-5 h-5 mr-2 text-primary" /> Lifetime Overview
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="border-t border-border pt-6 grid grid-cols-2 gap-4">
                        <div className="bg-muted/10 p-4 rounded-xl border border-border">
                            <div className="text-sm text-muted-foreground font-medium mb-1">Total Workouts</div>
                            <div className="text-3xl font-bold text-foreground">{lifetimeWorkouts}</div>
                        </div>
                        <div className="bg-muted/10 p-4 rounded-xl border border-border">
                            <div className="text-sm text-muted-foreground font-medium mb-1">Total Volume Lifted</div>
                            <div className="text-3xl font-bold text-foreground">{totalVolume.toLocaleString()} kg</div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="col-span-1 md:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center text-lg">
                            <TrendingUp className="w-5 h-5 mr-2 text-primary" /> Monthly Consistency
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="border-t border-border p-4">
                        {Object.keys(workoutCountsByMonth).length > 0 ? (
                            <div className="space-y-3">
                                {Object.entries(workoutCountsByMonth).map(([month, count]) => (
                                    <div key={month} className="flex justify-between items-center bg-muted/20 p-3 rounded-lg">
                                        <span className="font-medium text-foreground">{month}</span>
                                        <span className="font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">{count} workouts</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-muted-foreground italic">No workout history yet.</div>
                        )}
                    </CardContent>
                </Card>

                <Card className="col-span-1 md:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center text-lg">
                            <Dumbbell className="w-5 h-5 mr-2 text-primary" /> Top Exercises (Max Weight)
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 border-t border-border">
                        {topExercises.length > 0 ? (
                            <div className="divide-y divide-border">
                                {topExercises.map((ex, idx) => (
                                    <div key={idx} className="p-4 flex justify-between items-center hover:bg-muted/30 transition-colors">
                                        <span className="font-medium">{ex.name}</span>
                                        <span className="font-bold text-primary">{ex.weight} kg</span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12 text-muted-foreground italic border-b border-border">
                                Log some workouts with weight to see your top exercises.
                            </div>
                        )}
                        <div className="p-4 bg-muted/10">
                            <Button variant="outline" className="w-full font-bold" asChild>
                                <Link href="/workouts/new">Log a Workout</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
