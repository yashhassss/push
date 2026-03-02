"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Plus, Save, ArrowLeft, Trash2, Dumbbell, PlayCircle } from "lucide-react"
import { ExerciseSelectionModal } from "@/components/ExerciseSelectionModal"
import { Input } from "@/components/ui/input"
import { useRouter } from "next/navigation"

export default function RoutinesPage() {
    const [isCreating, setIsCreating] = useState(false)
    const [routineName, setRoutineName] = useState("New Routine")
    const [exercises, setExercises] = useState<{ id: string, name: string }[]>([])
    const [isExerciseModalOpen, setIsExerciseModalOpen] = useState(false)
    const router = useRouter()

    const [routines, setRoutines] = useState([
        { id: '1', name: 'Push Day', exercises: 'Bench Press, Overhead Press, Incline Dumbbell Press, Tricep Extensions...', isPreloaded: true },
        { id: '2', name: 'Pull Day', exercises: 'Deadlifts, Pull-ups, Barbell Rows, Bicep Curls...', isPreloaded: true },
        { id: '3', name: 'Legs Day', exercises: 'Squats, Leg Press, Romanian Deadlifts, Calf Raises...', isPreloaded: true }
    ])

    const handleSaveRoutine = () => {
        const sanitizedRoutineName = routineName.trim();
        if (!sanitizedRoutineName || sanitizedRoutineName.length === 0) {
            alert("Routine name cannot be empty.");
            return;
        }
        if (sanitizedRoutineName.length > 100) {
            alert("Routine name is too long (max 100 characters).");
            return;
        }
        if (exercises.length === 0) {
            alert("Please add at least one exercise.");
            return;
        }

        // We check the lengths of exercise names implicitly as they are selected from DB
        setRoutines([{
            id: Math.random().toString(),
            name: sanitizedRoutineName,
            exercises: exercises.map(e => e.name).join(', '),
            isPreloaded: false
        }, ...routines]);
        setIsCreating(false);
        setExercises([]);
        setRoutineName("New Routine");
    }

    const startRoutine = (routineId: string) => {
        router.push(`/workouts/new?routineId=${routineId}`);
    }

    if (isCreating) {
        return (
            <div className="space-y-6 max-w-2xl mx-auto pb-24 sm:pb-6">
                <header className="flex justify-between items-center mb-6 border-b border-border pb-4">
                    <Button variant="ghost" size="sm" onClick={() => setIsCreating(false)} className="-ml-2 text-muted-foreground">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back
                    </Button>
                    <Button size="sm" onClick={handleSaveRoutine} className="font-bold">
                        <Save className="w-4 h-4 mr-2" /> Save Routine
                    </Button>
                </header>

                <div className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-muted-foreground mb-1 block">Routine Name</label>
                        <Input
                            value={routineName}
                            onChange={(e) => setRoutineName(e.target.value)}
                            className="text-lg font-bold h-12"
                        />
                    </div>

                    <h3 className="text-lg font-semibold mt-8 mb-4">Exercises</h3>

                    {exercises.length === 0 ? (
                        <div className="text-center py-12 px-4 border border-dashed rounded-xl border-border">
                            <p className="text-muted-foreground mb-4">No exercises added yet.</p>
                            <Button onClick={() => setIsExerciseModalOpen(true)} variant="outline">
                                <Plus className="w-4 h-4 mr-2" /> Add Exercise
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {exercises.map((ex, i) => (
                                <Card key={ex.id}>
                                    <div className="p-3 flex items-center justify-between">
                                        <div className="flex items-center">
                                            <span className="text-muted-foreground w-6 text-sm">{i + 1}</span>
                                            <span className="font-medium">{ex.name}</span>
                                        </div>
                                        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive" onClick={() => setExercises(exercises.filter(e => e.id !== ex.id))}>
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                            <Button onClick={() => setIsExerciseModalOpen(true)} className="w-full mt-4 bg-primary/10 text-primary hover:bg-primary hover:text-primary-foreground font-bold shadow-sm" variant="outline">
                                <Plus className="w-5 h-5 mr-2" /> Add Exercise
                            </Button>
                        </div>
                    )}
                </div>

                <ExerciseSelectionModal
                    open={isExerciseModalOpen}
                    onOpenChange={setIsExerciseModalOpen}
                    onSelectExercise={(name) => {
                        setExercises([...exercises, { id: Math.random().toString(), name }])
                    }}
                />
            </div>
        )
    }

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <header className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Routines</h1>
                    <p className="text-muted-foreground">Manage your workout templates</p>
                </div>
                <Button className="font-bold shadow-sm" onClick={() => setIsCreating(true)}>
                    <Plus className="mr-2 w-4 h-4" /> New Routine
                </Button>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {routines.map(routine => (
                    <Card key={routine.id} className="hover:border-primary transition-colors cursor-pointer group" onClick={() => startRoutine(routine.id)}>
                        <CardHeader className="p-4">
                            <div className="flex items-center justify-between gap-4 mb-2">
                                <div>
                                    <CardTitle className="text-lg group-hover:text-primary transition-colors">{routine.name}</CardTitle>
                                    {routine.isPreloaded && (
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground bg-muted px-2 py-0.5 rounded-full mt-1 inline-block">Pre-loaded Routine</span>
                                    )}
                                </div>
                                <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 flex-shrink-0 transition-colors">
                                    <PlayCircle className="w-5 h-5" />
                                </Button>
                            </div>
                            <CardDescription className="text-sm line-clamp-2 mt-2">
                                {routine.exercises}
                            </CardDescription>
                        </CardHeader>
                    </Card>
                ))}
            </div>
        </div>
    )
}
