import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { queryClient } from "@/lib/queryClient";
import { Plus, Minus, Play, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface WorkoutPreferences {
  runDuration: number;
  walkDuration: number;
  totalRounds: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [runDuration, setRunDuration] = useState(60);
  const [walkDuration, setWalkDuration] = useState(30);
  const [totalRounds, setTotalRounds] = useState(5);

  const { data: preferences } = useQuery<WorkoutPreferences>({
    queryKey: ["/api/preferences"],
  });

  const savePreferencesMutation = useMutation({
    mutationFn: async (prefs: Partial<WorkoutPreferences>) => {
      const response = await fetch("/api/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(prefs),
      });
      if (!response.ok) throw new Error("Failed to save preferences");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/preferences"] });
    },
  });

  useEffect(() => {
    if (preferences) {
      setRunDuration(preferences.runDuration);
      setWalkDuration(preferences.walkDuration);
      setTotalRounds(preferences.totalRounds);
    }
  }, [preferences]);

  const totalDuration = (runDuration + walkDuration) * totalRounds;
  const totalRunTime = runDuration * totalRounds;
  const totalWalkTime = walkDuration * totalRounds;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartWorkout = () => {
    // Save preferences before starting workout
    savePreferencesMutation.mutate({
      runDuration,
      walkDuration,
      totalRounds,
      soundEnabled: true,
      vibrationEnabled: true,
    });

    // Store workout config in localStorage for the workout page
    localStorage.setItem('workoutConfig', JSON.stringify({
      runDuration,
      walkDuration,
      totalRounds
    }));

    setLocation('/workout');
  };

  const adjustValue = (value: number, delta: number, min: number, max: number) => {
    return Math.max(min, Math.min(max, value + delta));
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-card-dark px-6 py-4 shadow-lg">
        <h1 className="text-2xl font-bold text-center">Run Walk Run</h1>
        <p className="text-gray-400 text-center mt-1">Interval Training</p>
      </header>

      {/* Setup Form */}
      <main className="flex-1 px-6 py-8 space-y-8">
        {/* Run Interval */}
        <Card className="bg-card-dark border-0 rounded-2xl">
          <CardContent className="p-6">
            <label className="block text-lg font-semibold mb-4 text-run flex items-center">
              <RotateCcw className="mr-2" />
              Run Duration
            </label>
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => setRunDuration(adjustValue(runDuration, -5, 10, 600))}
                className="w-12 h-12 bg-run hover:bg-run/80 rounded-xl text-xl font-bold p-0"
              >
                <Minus />
              </Button>
              <div className="flex-1 text-center">
                <span className="text-4xl font-mono font-bold">{runDuration}</span>
                <span className="text-gray-400 ml-2">seconds</span>
              </div>
              <Button
                onClick={() => setRunDuration(adjustValue(runDuration, 5, 10, 600))}
                className="w-12 h-12 bg-run hover:bg-run/80 rounded-xl text-xl font-bold p-0"
              >
                <Plus />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Walk Interval */}
        <Card className="bg-card-dark border-0 rounded-2xl">
          <CardContent className="p-6">
            <label className="block text-lg font-semibold mb-4 text-walk flex items-center">
              <RotateCcw className="mr-2" />
              Walk Duration
            </label>
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => setWalkDuration(adjustValue(walkDuration, -5, 10, 300))}
                className="w-12 h-12 bg-walk hover:bg-walk/80 rounded-xl text-xl font-bold p-0"
              >
                <Minus />
              </Button>
              <div className="flex-1 text-center">
                <span className="text-4xl font-mono font-bold">{walkDuration}</span>
                <span className="text-gray-400 ml-2">seconds</span>
              </div>
              <Button
                onClick={() => setWalkDuration(adjustValue(walkDuration, 5, 10, 300))}
                className="w-12 h-12 bg-walk hover:bg-walk/80 rounded-xl text-xl font-bold p-0"
              >
                <Plus />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Rounds */}
        <Card className="bg-card-dark border-0 rounded-2xl">
          <CardContent className="p-6">
            <label className="block text-lg font-semibold mb-4 text-control flex items-center">
              <RotateCcw className="mr-2" />
              Number of Rounds
            </label>
            <div className="flex items-center space-x-4">
              <Button
                onClick={() => setTotalRounds(adjustValue(totalRounds, -1, 1, 50))}
                className="w-12 h-12 bg-control hover:bg-control/80 rounded-xl text-xl font-bold p-0"
              >
                <Minus />
              </Button>
              <div className="flex-1 text-center">
                <span className="text-4xl font-mono font-bold">{totalRounds}</span>
                <span className="text-gray-400 ml-2">rounds</span>
              </div>
              <Button
                onClick={() => setTotalRounds(adjustValue(totalRounds, 1, 1, 50))}
                className="w-12 h-12 bg-control hover:bg-control/80 rounded-xl text-xl font-bold p-0"
              >
                <Plus />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Workout Preview */}
        <Card className="bg-gray-800 border-0 rounded-2xl">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-3 text-white">Workout Preview</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-white">Total Duration:</span>
                <span className="font-mono text-white">{formatTime(totalDuration)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white">Run Time:</span>
                <span className="font-mono text-run">{formatTime(totalRunTime)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white">Walk Time:</span>
                <span className="font-mono text-walk">{formatTime(totalWalkTime)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Start Button */}
      <div className="p-6">
        <Button
          onClick={handleStartWorkout}
          className="w-full bg-run hover:bg-run/80 text-white font-bold py-4 px-8 rounded-2xl text-xl"
          disabled={savePreferencesMutation.isPending}
        >
          <Play className="mr-3" />
          Start Workout
        </Button>
      </div>
    </div>
  );
}
