"use client"

import { useState, useMemo } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Search, Plus, Dumbbell } from "lucide-react"

const COMMON_EXERCISES = [
    // Chest
    { id: "e1", name: "Bench Press (Barbell)", category: "Chest" },
    { id: "e2", name: "Incline Bench Press (Barbell)", category: "Chest" },
    { id: "e3", name: "Decline Bench Press (Barbell)", category: "Chest" },
    { id: "e4", name: "Bench Press (Dumbbell)", category: "Chest" },
    { id: "e5", name: "Incline Bench Press (Dumbbell)", category: "Chest" },
    { id: "e6", name: "Decline Bench Press (Dumbbell)", category: "Chest" },
    { id: "e7", name: "Chest Fly (Cable)", category: "Chest" },
    { id: "e8", name: "Chest Fly (Dumbbell)", category: "Chest" },
    { id: "e9", name: "Pec Deck (Machine)", category: "Chest" },
    { id: "e10", name: "Push Up", category: "Chest" },
    { id: "e11", name: "Dips", category: "Chest" },
    { id: "e12", name: "Guillotine Press", category: "Chest" },

    // Back
    { id: "e13", name: "Deadlift (Barbell)", category: "Back" },
    { id: "e14", name: "Rack Pull (Barbell)", category: "Back" },
    { id: "e15", name: "Pull Up", category: "Back" },
    { id: "e16", name: "Chin Up", category: "Back" },
    { id: "e17", name: "Lat Pulldown (Cable)", category: "Back" },
    { id: "e18", name: "Straight Arm Pulldown (Cable)", category: "Back" },
    { id: "e19", name: "Barbell Row", category: "Back" },
    { id: "e20", name: "Pendlay Row", category: "Back" },
    { id: "e21", name: "Seated Cable Row", category: "Back" },
    { id: "e22", name: "Dumbbell Row", category: "Back" },
    { id: "e23", name: "T-Bar Row", category: "Back" },
    { id: "e24", name: "Meadows Row", category: "Back" },

    // Legs - Quads
    { id: "e25", name: "Squat (Barbell)", category: "Legs" },
    { id: "e26", name: "Front Squat (Barbell)", category: "Legs" },
    { id: "e27", name: "Hack Squat (Machine)", category: "Legs" },
    { id: "e28", name: "Leg Press", category: "Legs" },
    { id: "e29", name: "Bulgarian Split Squat", category: "Legs" },
    { id: "e30", name: "Lunges (Dumbbell)", category: "Legs" },
    { id: "e31", name: "Leg Extension (Machine)", category: "Legs" },
    { id: "e32", name: "Goblet Squat", category: "Legs" },

    // Legs - Hamstrings & Glutes
    { id: "e33", name: "Romanian Deadlift (Barbell)", category: "Legs" },
    { id: "e34", name: "Romanian Deadlift (Dumbbell)", category: "Legs" },
    { id: "e35", name: "Stiff-Legged Deadlift", category: "Legs" },
    { id: "e36", name: "Good Morning (Barbell)", category: "Legs" },
    { id: "e37", name: "Leg Curl (Seated Machine)", category: "Legs" },
    { id: "e38", name: "Leg Curl (Prone Machine)", category: "Legs" },
    { id: "e39", name: "Hip Thrust (Barbell)", category: "Legs" },
    { id: "e40", name: "Glute Bridge", category: "Legs" },

    // Legs - Calves
    { id: "e41", name: "Standing Calf Raise", category: "Legs" },
    { id: "e42", name: "Seated Calf Raise", category: "Legs" },
    { id: "e43", name: "Donkey Calf Raise", category: "Legs" },

    // Shoulders
    { id: "e44", name: "Overhead Press (Barbell)", category: "Shoulders" },
    { id: "e45", name: "Overhead Press (Dumbbell)", category: "Shoulders" },
    { id: "e46", name: "Arnold Press (Dumbbell)", category: "Shoulders" },
    { id: "e47", name: "Lateral Raise (Dumbbell)", category: "Shoulders" },
    { id: "e48", name: "Lateral Raise (Cable)", category: "Shoulders" },
    { id: "e49", name: "Front Raise (Dumbbell)", category: "Shoulders" },
    { id: "e50", name: "Upright Row (Barbell)", category: "Shoulders" },
    { id: "e51", name: "Rear Delt Fly (Machine)", category: "Shoulders" },
    { id: "e52", name: "Rear Delt Fly (Dumbbell)", category: "Shoulders" },
    { id: "e53", name: "Face Pull (Cable)", category: "Shoulders" },
    { id: "e54", name: "Shrugs (Barbell)", category: "Shoulders" },

    // Arms - Biceps
    { id: "e55", name: "Bicep Curl (Barbell)", category: "Arms" },
    { id: "e56", name: "Bicep Curl (Dumbbell)", category: "Arms" },
    { id: "e57", name: "Hammer Curl (Dumbbell)", category: "Arms" },
    { id: "e58", name: "Preacher Curl (EZ Bar)", category: "Arms" },
    { id: "e59", name: "Incline Bicep Curl (Dumbbell)", category: "Arms" },
    { id: "e60", name: "Spider Curl", category: "Arms" },

    // Arms - Triceps
    { id: "e61", name: "Tricep Pushdown (Cable)", category: "Arms" },
    { id: "e62", name: "Overhead Tricep Extension (Dumbbell)", category: "Arms" },
    { id: "e63", name: "Skullcrusher (EZ Bar)", category: "Arms" },
    { id: "e64", name: "Close Grip Bench Press", category: "Arms" },
    { id: "e65", name: "Tricep Kickback (Dumbbell)", category: "Arms" },

    // Arms - Forearms
    { id: "e66", name: "Wrist Curl", category: "Arms" },
    { id: "e67", name: "Reverse Wrist Curl", category: "Arms" },
    { id: "e68", name: "Farmers Walk", category: "Arms" },

    // Core
    { id: "e69", name: "Crunch", category: "Core" },
    { id: "e70", name: "Cable Crunch", category: "Core" },
    { id: "e71", name: "Plank", category: "Core" },
    { id: "e72", name: "Hanging Leg Raise", category: "Core" },
    { id: "e73", name: "Russian Twist", category: "Core" },
    { id: "e74", name: "Ab Wheel Rollout", category: "Core" },
    { id: "e75", name: "Bicycle Crunch", category: "Core" },

    // Cardio
    { id: "e76", name: "Treadmill Running", category: "Cardio" },
    { id: "e77", name: "Stationary Bike", category: "Cardio" },
    { id: "e78", name: "Rowing Machine", category: "Cardio" },
    { id: "e79", name: "Stairmaster", category: "Cardio" },
    { id: "e80", name: "Jump Rope", category: "Cardio" }
]

export function ExerciseSelectionModal({
    open,
    onOpenChange,
    onSelectExercise
}: {
    open: boolean,
    onOpenChange: (open: boolean) => void,
    onSelectExercise: (exerciseName: string) => void
}) {
    const [searchQuery, setSearchQuery] = useState("")

    const filteredExercises = useMemo(() => {
        if (!searchQuery) return COMMON_EXERCISES
        return COMMON_EXERCISES.filter(ex =>
            ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ex.category.toLowerCase().includes(searchQuery.toLowerCase())
        )
    }, [searchQuery])

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[425px] h-[80vh] flex flex-col p-0 gap-0">
                <DialogHeader className="p-4 pb-2">
                    <DialogTitle>Select Exercise</DialogTitle>
                </DialogHeader>
                <div className="px-4 pb-2 border-b border-border">
                    <div className="relative">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search exercises..."
                            className="pl-8 bg-muted/50 focus-visible:ring-primary"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-muted">
                    {filteredExercises.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                            <Dumbbell className="w-10 h-10 mx-auto opacity-20 mb-3" />
                            No exercises found
                        </div>
                    ) : (
                        <div className="space-y-1">
                            {filteredExercises.map(exercise => (
                                <button
                                    key={exercise.id}
                                    onClick={() => {
                                        onSelectExercise(exercise.name);
                                        onOpenChange(false);
                                    }}
                                    className="w-full flex justify-between items-center p-3 rounded-md hover:bg-muted transition-colors text-left"
                                >
                                    <div>
                                        <div className="font-medium text-foreground">{exercise.name}</div>
                                        <div className="text-xs text-muted-foreground">{exercise.category}</div>
                                    </div>
                                    <Plus className="w-4 h-4 text-primary" />
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
