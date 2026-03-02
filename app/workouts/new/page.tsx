"use client"

import { useState, useEffect, Suspense } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Plus, Save, TimerReset, Flame } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useRouter, useSearchParams } from 'next/navigation'
import { ExerciseSelectionModal } from '@/components/ExerciseSelectionModal'
import { createClient } from '@/utils/supabase/client'

type SetLog = {
    id: string
    weight: string
    reps: string
    rpe: string
    type: string
    completed: boolean
}

type ExerciseLog = {
    id: string
    name: string
    sets: SetLog[]
}

function NewWorkoutContent() {
    const [exercises, setExercises] = useState<ExerciseLog[]>([])
    const [workoutName, setWorkoutName] = useState('Evening Workout')
    const [isExerciseModalOpen, setIsExerciseModalOpen] = useState(false)
    const [restTimer, setRestTimer] = useState<number | null>(null)
    const [isSaving, setIsSaving] = useState(false)
    const [warmupWeights, setWarmupWeights] = useState<Record<string, number>>({})

    const router = useRouter()
    const searchParams = useSearchParams()

    // Fetch previous maximums for active exercises to suggest warmups
    const fetchWarmupWeights = async (exercisesList: ExerciseLog[]) => {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const newMap = { ...warmupWeights };
        let hasChanges = false;

        for (const ex of exercisesList) {
            if (!newMap[ex.name]) {
                const { data: dbEx } = await supabase
                    .from('exercises')
                    .select('id')
                    .ilike('name', ex.name)
                    .limit(1)
                    .single();

                if (dbEx) {
                    const { data: topSet } = await supabase
                        .from('sets')
                        .select('weight, workouts!inner(user_id)')
                        .eq('exercise_id', dbEx.id)
                        .eq('workouts.user_id', user.id)
                        .order('weight', { ascending: false })
                        .limit(1)
                        .single();

                    if (topSet && topSet.weight) {
                        newMap[ex.name] = topSet.weight;
                        hasChanges = true;
                    }
                }
            }
        }

        if (hasChanges) {
            setWarmupWeights(newMap);
        }
    }

    // Trigger warmup fetch when an exercise is added
    useEffect(() => {
        if (exercises.length > 0) {
            fetchWarmupWeights(exercises);
        }
    }, [exercises.length])

    // Load pre-loaded routine if ID matches
    useEffect(() => {
        const routineId = searchParams.get('routineId')
        if (routineId === '1') {
            setWorkoutName('Push Day')
            setExercises([
                { id: Math.random().toString(), name: 'Bench Press (Barbell)', sets: [{ id: Math.random().toString(), weight: "", reps: "", rpe: "", type: "regular", completed: false }] },
                { id: Math.random().toString(), name: 'Overhead Press (Dumbbell)', sets: [{ id: Math.random().toString(), weight: "", reps: "", rpe: "", type: "regular", completed: false }] },
                { id: Math.random().toString(), name: 'Incline Bench Press (Dumbbell)', sets: [{ id: Math.random().toString(), weight: "", reps: "", rpe: "", type: "regular", completed: false }] },
                { id: Math.random().toString(), name: 'Tricep Pushdown (Cable)', sets: [{ id: Math.random().toString(), weight: "", reps: "", rpe: "", type: "regular", completed: false }] }
            ])
        } else if (routineId === '2') {
            setWorkoutName('Pull Day')
            setExercises([
                { id: Math.random().toString(), name: 'Deadlift (Barbell)', sets: [{ id: Math.random().toString(), weight: "", reps: "", rpe: "", type: "regular", completed: false }] },
                { id: Math.random().toString(), name: 'Pull Up', sets: [{ id: Math.random().toString(), weight: "", reps: "", rpe: "", type: "regular", completed: false }] },
                { id: Math.random().toString(), name: 'Barbell Row', sets: [{ id: Math.random().toString(), weight: "", reps: "", rpe: "", type: "regular", completed: false }] },
                { id: Math.random().toString(), name: 'Bicep Curl (Barbell)', sets: [{ id: Math.random().toString(), weight: "", reps: "", rpe: "", type: "regular", completed: false }] }
            ])
        } else if (routineId === '3') {
            setWorkoutName('Legs Day')
            setExercises([
                { id: Math.random().toString(), name: 'Squat (Barbell)', sets: [{ id: Math.random().toString(), weight: "", reps: "", rpe: "", type: "regular", completed: false }] },
                { id: Math.random().toString(), name: 'Leg Press', sets: [{ id: Math.random().toString(), weight: "", reps: "", rpe: "", type: "regular", completed: false }] },
                { id: Math.random().toString(), name: 'Romanian Deadlift (Barbell)', sets: [{ id: Math.random().toString(), weight: "", reps: "", rpe: "", type: "regular", completed: false }] },
                { id: Math.random().toString(), name: 'Standing Calf Raise', sets: [{ id: Math.random().toString(), weight: "", reps: "", rpe: "", type: "regular", completed: false }] }
            ])
        }
    }, [searchParams])

    useEffect(() => {
        if (restTimer === null) return;
        if (restTimer <= 0) {
            setRestTimer(null);
            return;
        }
        const interval = setInterval(() => {
            setRestTimer(prev => prev !== null ? prev - 1 : null);
        }, 1000);
        return () => clearInterval(interval);
    }, [restTimer])

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }

    const startRest = () => {
        setRestTimer(90); // 1:30 default rest
    }

    const addExercise = (exerciseName: string) => {
        setExercises([
            ...exercises,
            {
                id: Math.random().toString(),
                name: exerciseName,
                sets: [{ id: Math.random().toString(), weight: "", reps: "", rpe: "", type: "regular", completed: false }]
            }
        ])
    }

    const addSet = (exerciseId: string) => {
        setExercises(exercises.map(ex => {
            if (ex.id === exerciseId) {
                const lastSet = ex.sets[ex.sets.length - 1];
                return {
                    ...ex,
                    sets: [...ex.sets, {
                        id: Math.random().toString(),
                        weight: lastSet ? lastSet.weight : "",
                        reps: lastSet ? lastSet.reps : "",
                        rpe: "",
                        type: "regular",
                        completed: false
                    }]
                }
            }
            return ex;
        }))
    }

    const updateSet = (exerciseId: string, setId: string, field: keyof SetLog, value: any) => {
        setExercises(exercises.map(ex => {
            if (ex.id === exerciseId) {
                return {
                    ...ex,
                    sets: ex.sets.map(s => s.id === setId ? { ...s, [field]: value } : s)
                }
            }
            return ex;
        }))
    }

    const toggleSetComplete = (exerciseId: string, setId: string, currentCompleted: boolean) => {
        updateSet(exerciseId, setId, 'completed', !currentCompleted);
        if (!currentCompleted) {
            startRest(); // Only start rest timer when marking a set as done
        }
    }

    const handleFinish = async () => {
        // Strict Input Validation & Sanitization
        const sanitizedWorkoutName = workoutName.trim()
        if (!sanitizedWorkoutName || sanitizedWorkoutName.length === 0) {
            alert("Workout name cannot be empty.")
            return
        }
        if (sanitizedWorkoutName.length > 100) {
            alert("Workout name is too long (max 100 characters).")
            return
        }

        if (exercises.length === 0) {
            alert("Please add at least one exercise.")
            return
        }

        for (const ex of exercises) {
            if (ex.name.length > 100) {
                alert(`Exercise name "${ex.name}" is too long.`)
                return
            }
            const completedSets = ex.sets.filter(s => s.completed)
            for (const s of completedSets) {
                const repsVal = parseInt(s.reps)
                const weightVal = parseFloat(s.weight)

                if (isNaN(repsVal) || repsVal < 1 || repsVal > 1000) {
                    alert(`Invalid reps for ${ex.name}. Must be positive and reasonable.`)
                    return
                }
                if (isNaN(weightVal) || weightVal < 0 || weightVal > 5000) {
                    alert(`Invalid weight for ${ex.name}. Must be positive and reasonable.`)
                    return
                }
                if (s.rpe) {
                    const rpeVal = parseFloat(s.rpe)
                    if (isNaN(rpeVal) || rpeVal < 1 || rpeVal > 10) {
                        alert(`Invalid RPE for ${ex.name}. Must be between 1 and 10.`)
                        return
                    }
                }
            }
        }

        setIsSaving(true);
        const supabase = createClient();

        try {
            const { data: { user } } = await supabase.auth.getUser();

            if (!user) {
                alert("You must be signed in to save a workout.");
                router.push("/sign-in");
                return;
            }

            // 1. Create Workout Registration
            const { data: workoutData, error: workoutError } = await supabase
                .from('workouts')
                .insert({ user_id: user.id, name: sanitizedWorkoutName })
                .select()
                .single();

            if (workoutError || !workoutData) {
                throw new Error("Failed to create workout entry");
            }

            // 2. Prepare Sets & Ensure Exercises Exist
            const setsToInsert = [];
            let setIndexCount = 1;

            for (const ex of exercises) {
                let exerciseDbId = null;

                // Look up exercise in DB or create it
                const { data: existingEx } = await supabase
                    .from('exercises')
                    .select('id')
                    .ilike('name', ex.name)
                    .limit(1)
                    .single();

                if (existingEx) {
                    exerciseDbId = existingEx.id;
                } else {
                    const { data: newEx, error: newExError } = await supabase
                        .from('exercises')
                        .insert({ user_id: user.id, name: ex.name })
                        .select()
                        .single();

                    if (newEx && !newExError) {
                        exerciseDbId = newEx.id;
                    }
                }

                // If we got an exercise ID somehow, queue the completed sets
                if (exerciseDbId) {
                    for (const s of ex.sets) {
                        if (s.completed && s.reps) {
                            setsToInsert.push({
                                workout_id: workoutData.id,
                                exercise_id: exerciseDbId,
                                set_num: setIndexCount++,
                                weight: s.weight ? parseFloat(s.weight) : 0,
                                reps: parseInt(s.reps),
                                rpe: s.rpe ? parseFloat(s.rpe) : null,
                                set_type: s.type
                            });
                        }
                    }
                }
            }

            // 3. Batch Insert Sets
            if (setsToInsert.length > 0) {
                const { error: setsError } = await supabase.from('sets').insert(setsToInsert);
                if (setsError) {
                    console.error("Warning: Failed to save some sets", setsError);
                }
            }

            // Navigate away when done
            router.push('/workouts');
            router.refresh();

        } catch (error) {
            console.error(error);
            alert("An error occurred while saving your workout.");
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <div className="space-y-6 pb-24 sm:pb-6">
            <header className="flex justify-between items-center bg-background/95 backdrop-blur z-40 sticky top-0 py-2 sm:py-0 border-b sm:border-none border-border">
                <input
                    value={workoutName}
                    onChange={(e) => setWorkoutName(e.target.value)}
                    className="text-2xl font-bold bg-transparent border-none outline-none focus:ring-0 p-0 w-3/4 text-foreground sm:text-3xl"
                />
                <Button size="sm" onClick={handleFinish} disabled={isSaving} className="hidden sm:flex font-bold hover:bg-primary/90">
                    <Save className="mr-2 w-4 h-4" />{isSaving ? "Saving..." : "Finish Workout"}
                </Button>
                <Button size="sm" onClick={handleFinish} disabled={isSaving} className="sm:hidden font-bold hover:bg-primary/90">
                    {isSaving ? "Saving..." : "Finish"}
                </Button>
            </header>

            {/* Timer Bar */}
            {restTimer !== null ? (
                <div onClick={() => setRestTimer(null)} className="flex items-center justify-between bg-primary/10 hover:bg-primary/20 transition-colors text-primary px-4 py-2 rounded-lg font-mono font-medium cursor-pointer">
                    <div className="flex items-center"><TimerReset className="w-4 h-4 mr-2" /> {formatTime(restTimer)}</div>
                    <span className="text-xs uppercase tracking-wider font-bold">Resting (Click to stop)</span>
                </div>
            ) : (
                <div onClick={startRest} className="flex items-center justify-between bg-muted/50 hover:bg-muted text-muted-foreground px-4 py-2 rounded-lg font-mono font-medium cursor-pointer">
                    <div className="flex items-center"><TimerReset className="w-4 h-4 mr-2" /> --:--</div>
                    <span className="text-xs uppercase tracking-wider font-bold">Start Timer</span>
                </div>
            )}

            <div className="space-y-6">
                {exercises.map((exercise, index) => (
                    <Card key={exercise.id} className="overflow-hidden">
                        <CardHeader className="p-4 bg-muted/20 border-b border-border">
                            <CardTitle className="text-lg flex flex-col sm:flex-row sm:items-center justify-between text-primary gap-2">
                                <div className="flex items-center">
                                    <span className="text-muted-foreground font-normal text-sm mr-2">{index + 1}</span>
                                    {exercise.name}
                                </div>
                                {warmupWeights[exercise.name] && (
                                    <div className="text-xs font-normal text-muted-foreground bg-background px-3 py-1 rounded-full border border-border flex items-center shadow-sm">
                                        <Flame className="w-3 h-3 mr-1 text-orange-500" />
                                        Warm-up: {Math.round(warmupWeights[exercise.name] * 0.5)}kg (50%) &bull; {Math.round(warmupWeights[exercise.name] * 0.7)}kg (70%)
                                    </div>
                                )}
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <table className="w-full text-sm text-center">
                                <thead>
                                    <tr className="text-muted-foreground border-b border-border/50 font-medium">
                                        <th className="py-2 w-12 text-center">Set</th>
                                        <th className="py-2 min-w-20">kg</th>
                                        <th className="py-2 min-w-20">Reps</th>
                                        <th className="py-2 text-center text-xs">RPE<br /><span className="text-[10px] opacity-70">(opt)</span></th>
                                        <th className="py-2 w-12 pr-4 text-right">Done</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {exercise.sets.map((set, sIdx) => (
                                        <tr key={set.id} className={`group transition-colors ${set.completed ? 'bg-emerald-500/10' : 'hover:bg-muted/30'}`}>
                                            <td className="py-2 text-muted-foreground font-medium">
                                                {set.type === 'warmup' ? 'W' : set.type === 'drop' ? 'D' : set.type === 'failure' ? 'F' : sIdx + 1}
                                            </td>
                                            <td className="py-2 px-1">
                                                <Input
                                                    value={set.weight}
                                                    onChange={(e) => updateSet(exercise.id, set.id, 'weight', e.target.value)}
                                                    className="h-8 text-center bg-transparent border-transparent hover:border-border focus:border-ring font-mono font-bold text-lg" placeholder="-" type="number" step="0.5"
                                                    disabled={set.completed}
                                                />
                                            </td>
                                            <td className="py-2 px-1">
                                                <Input
                                                    value={set.reps}
                                                    onChange={(e) => updateSet(exercise.id, set.id, 'reps', e.target.value)}
                                                    className="h-8 text-center bg-transparent border-transparent hover:border-border focus:border-ring font-mono font-bold text-lg" placeholder="-" type="number"
                                                    disabled={set.completed}
                                                />
                                            </td>
                                            <td className="py-2 px-1">
                                                <Input
                                                    value={set.rpe}
                                                    onChange={(e) => updateSet(exercise.id, set.id, 'rpe', e.target.value)}
                                                    className="h-8 text-center bg-transparent border-transparent hover:border-border focus:border-ring text-muted-foreground" placeholder="-" type="number" max="10"
                                                    disabled={set.completed}
                                                />
                                            </td>
                                            <td className="py-2 pr-4 text-right">
                                                <button
                                                    onClick={() => toggleSetComplete(exercise.id, set.id, set.completed)}
                                                    className={`w-8 h-8 rounded flex items-center justify-center transition-all ml-auto ${set.completed
                                                        ? 'bg-emerald-500 text-white shadow-md'
                                                        : 'bg-muted/50 text-muted-foreground hover:bg-emerald-500/20 hover:text-emerald-500'
                                                        }`}
                                                >
                                                    ✓
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <div className="p-2 flex justify-center border-t border-border/50">
                                <Button variant="ghost" size="sm" onClick={() => addSet(exercise.id)} className="text-muted-foreground hover:text-primary w-full max-w-[200px]">
                                    <Plus className="w-4 h-4 mr-1" /> Add Set
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {exercises.length === 0 && (
                    <div className="text-center py-12 px-4 border border-dashed rounded-xl border-border">
                        <DumbbellIcon className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                        <h3 className="text-lg font-medium text-foreground mb-1">Workout is empty</h3>
                        <p className="text-muted-foreground mb-6">Add an exercise to get started.</p>
                        <Button onClick={() => setIsExerciseModalOpen(true)} className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold" size="sm">
                            <Plus className="w-4 h-4 mr-2" /> Add your first exercise
                        </Button>
                    </div>
                )}
            </div>

            {exercises.length > 0 && (
                <Button onClick={() => setIsExerciseModalOpen(true)} className="w-full mt-6 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground font-bold shadow-sm" variant="outline" size="lg">
                    <Plus className="w-5 h-5 mr-2" /> Add Exercise
                </Button>
            )}

            <ExerciseSelectionModal
                open={isExerciseModalOpen}
                onOpenChange={setIsExerciseModalOpen}
                onSelectExercise={addExercise}
            />
        </div>
    )
}

export default function NewWorkoutPage() {
    return (
        <Suspense fallback={<div className="flex h-64 items-center justify-center text-muted-foreground font-mono">Loading workout...</div>}>
            <NewWorkoutContent />
        </Suspense>
    )
}

function DumbbellIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M14.4 14.4 9.6 9.6" />
            <path d="M18.657 21.485a2 2 0 1 1-2.829-2.828l-1.767 1.768a2 2 0 1 1-2.829-2.829l6.364-6.364a2 2 0 1 1 2.829 2.829l-1.768 1.767a2 2 0 1 1 2.828 2.829z" />
            <path d="m21.5 21.5-1.4-1.4" />
            <path d="M3.9 3.9 2.5 2.5" />
            <path d="M6.404 2.757a2 2 0 1 0-2.829 2.828l1.768-1.767a2 2 0 1 0 2.829 2.829L1.808 12.91a2 2 0 1 0 2.829 2.829l1.767-1.768a2 2 0 1 0 2.829 2.829z" />
        </svg>
    )
}
