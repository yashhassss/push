import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import Link from "next/link";
import { Play, Activity, Clock, Flame } from "lucide-react";

export default async function Dashboard() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/sign-in");
  }

  // Fetch recent workouts for history list display (last 3)
  const { data: recentWorkouts } = await supabase
    .from("workouts")
    .select("*, sets(count)")
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .limit(3);

  // Fetch all workouts from the past 7 days to calculate true weekly stats
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const { data: weeklyWorkouts } = await supabase
    .from("workouts")
    .select("id, date, sets(weight, reps)")
    .eq("user_id", user.id)
    .gte("date", oneWeekAgo.toISOString());

  let totalVolume = 0;
  let totalSets = 0;

  if (weeklyWorkouts) {
    weeklyWorkouts.forEach(w => {
      w.sets?.forEach((s: any) => {
        totalVolume += (s.weight || 0) * (s.reps || 0);
        totalSets += 1;
      });
    });
  }

  const workoutsThisWeek = weeklyWorkouts?.length || 0;
  // Estimate time: ~2 minutes per set (1.5 min rest + 30s active)
  const estimatedMinutes = totalSets * 2;
  const timeTrainedThisWeek = `${Math.floor(estimatedMinutes / 60)}h ${estimatedMinutes % 60}m`;
  const volumeThisWeek = `${totalVolume.toLocaleString()} kg`;

  return (
    <div className="space-y-6">
      <header className="flex flex-col space-y-1 mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-primary">
          Ready to workout, {user.user_metadata?.user_name || "Athlete"}?
        </h1>
        <p className="text-muted-foreground">Here is your summary for this week.</p>
      </header>

      {/* Primary Action Button */}
      <Button size="lg" className="w-full text-lg py-8 shadow-lg font-bold" asChild>
        <Link href="/workouts/new">
          <Play className="mr-2" /> Start Empty Workout
        </Link>
      </Button>

      {/* Stats Summary */}
      <h2 className="text-xl font-semibold mt-8">Weekly Stats</h2>
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-card">
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
              <Activity className="w-4 h-4 mr-1 text-primary" /> Workouts
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">{workoutsThisWeek}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
              <Clock className="w-4 h-4 mr-1 text-primary" /> Time
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold">{timeTrainedThisWeek}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="p-4 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center">
              <Flame className="w-4 h-4 mr-1 text-primary" /> Volume
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 pt-0">
            <div className="text-2xl font-bold truncate" title={volumeThisWeek}>{volumeThisWeek}</div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Workouts */}
      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-xl font-semibold">History</h2>
        <Link href="/workouts" className="text-primary text-sm font-medium hover:underline">View all</Link>
      </div>

      <div className="space-y-4">
        {recentWorkouts && recentWorkouts.length > 0 ? (
          recentWorkouts.map((workout) => (
            <Card key={workout.id} className="hover:border-primary transition-colors cursor-pointer">
              <CardHeader className="p-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg">{workout.name || "Evening Workout"}</CardTitle>
                    <CardDescription>
                      {new Date(workout.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold">{workout.sets?.[0]?.count || 0} Sets</span>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        ) : (
          <div className="text-center py-12 border border-dashed rounded-lg border-border">
            <p className="text-muted-foreground">No recent workouts recorded.</p>
          </div>
        )}
      </div>

    </div>
  );
}
