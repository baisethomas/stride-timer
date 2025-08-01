import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Share, RotateCcw, Trophy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SessionData {
  runDuration: number;
  walkDuration: number;
  totalRounds: number;
  completedRounds: number;
  totalDuration: number;
  totalRunTime: number;
  totalWalkTime: number;
  completed: boolean;
}

export default function Summary() {
  const { sessionId } = useParams();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [sessionData, setSessionData] = useState<SessionData | null>(null);

  const saveSessionMutation = useMutation({
    mutationFn: async (data: SessionData) => {
      const response = await fetch("/api/workout-sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to save session");
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Workout Saved!",
        description: "Your workout has been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Save Failed",
        description: "Failed to save your workout. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (sessionId === 'current') {
      // Load from localStorage
      const savedSession = localStorage.getItem('currentSession');
      if (savedSession) {
        const data = JSON.parse(savedSession) as SessionData;
        
        // Calculate actual totals based on completed rounds
        const actualRunTime = data.runDuration * data.completedRounds;
        const actualWalkTime = data.walkDuration * (data.completedRounds - 1); // One less walk phase
        const actualTotalTime = actualRunTime + actualWalkTime;
        
        const updatedData = {
          ...data,
          totalDuration: actualTotalTime,
          totalRunTime: actualRunTime,
          totalWalkTime: actualWalkTime,
          completed: data.completedRounds === data.totalRounds,
        };
        
        setSessionData(updatedData);
        
        // Auto-save the session
        saveSessionMutation.mutate(updatedData);
        
        // Clear localStorage
        localStorage.removeItem('currentSession');
        localStorage.removeItem('workoutConfig');
      } else {
        setLocation('/');
      }
    }
  }, [sessionId, setLocation, saveSessionMutation]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleShare = async () => {
    if (!sessionData) return;
    
    const shareText = `🏃‍♂️ Just completed a Run Walk Run workout!\n\n` +
      `💪 ${sessionData.completedRounds}/${sessionData.totalRounds} rounds completed\n` +
      `⏱️ Total time: ${formatTime(sessionData.totalDuration)}\n` +
      `🏃‍♂️ Run time: ${formatTime(sessionData.totalRunTime)}\n` +
      `🚶‍♂️ Walk time: ${formatTime(sessionData.totalWalkTime)}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Run Walk Run Workout',
          text: shareText,
        });
      } catch (error) {
        // User cancelled or error occurred
      }
    } else {
      // Fallback: copy to clipboard
      try {
        await navigator.clipboard.writeText(shareText);
        toast({
          title: "Copied!",
          description: "Workout summary copied to clipboard.",
        });
      } catch (error) {
        toast({
          title: "Share Failed",
          description: "Unable to share workout summary.",
          variant: "destructive",
        });
      }
    }
  };

  const handleNewWorkout = () => {
    setLocation('/');
  };

  if (!sessionData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl">Loading summary...</div>
        </div>
      </div>
    );
  }

  const completionPercentage = Math.round((sessionData.completedRounds / sessionData.totalRounds) * 100);
  const isPersonalBest = sessionData.completed && sessionData.completedRounds >= sessionData.totalRounds;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-card-dark px-6 py-4 text-center">
        <div className="w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mx-auto mb-3">
          <Check className="text-2xl" />
        </div>
        <h1 className="text-2xl font-bold">
          {sessionData.completed ? 'Workout Complete!' : 'Workout Summary'}
        </h1>
        <p className="text-gray-400 mt-1">
          {sessionData.completed 
            ? 'Great job on finishing your session' 
            : `${completionPercentage}% completed`
          }
        </p>
      </header>

      {/* Stats */}
      <main className="flex-1 px-6 py-8 space-y-6">
        {/* Primary Stats */}
        <div className="grid grid-cols-2 gap-4">
          <Card className="bg-card-dark border-0 rounded-2xl">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-mono font-bold text-control">
                {formatTime(sessionData.totalDuration)}
              </div>
              <div className="text-gray-400 mt-1">Total Time</div>
            </CardContent>
          </Card>
          <Card className="bg-card-dark border-0 rounded-2xl">
            <CardContent className="p-6 text-center">
              <div className="text-3xl font-mono font-bold text-control">
                {sessionData.completedRounds}
              </div>
              <div className="text-gray-400 mt-1">Rounds</div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Breakdown */}
        <Card className="bg-card-dark border-0 rounded-2xl">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4">Session Breakdown</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-run rounded-full"></div>
                  <span>Running Time</span>
                </div>
                <span className="font-mono font-semibold">
                  {formatTime(sessionData.totalRunTime)}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <div className="flex items-center space-x-3">
                  <div className="w-4 h-4 bg-walk rounded-full"></div>
                  <span>Walking Time</span>
                </div>
                <span className="font-mono font-semibold">
                  {formatTime(sessionData.totalWalkTime)}
                </span>
              </div>
              <div className="flex justify-between items-center py-2 border-t border-gray-700 pt-3">
                <span className="font-semibold">Completion Rate</span>
                <span className="font-mono font-semibold">{completionPercentage}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Achievement (only show if workout completed) */}
        {isPersonalBest && (
          <Card className="bg-gradient-to-r from-green-600 to-green-500 border-0 rounded-2xl">
            <CardContent className="p-6 text-center">
              <Trophy className="text-3xl mb-3 mx-auto" />
              <h3 className="text-lg font-bold mb-1">Workout Complete!</h3>
              <p className="text-green-100">You completed all your planned rounds</p>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Action Buttons */}
      <div className="p-6 space-y-3">
        <Button
          onClick={handleShare}
          className="w-full bg-control hover:bg-control/80 text-white font-bold py-4 px-8 rounded-2xl text-lg"
        >
          <Share className="mr-3" />
          Save & Share
        </Button>
        <Button
          onClick={handleNewWorkout}
          className="w-full bg-gray-700 hover:bg-gray-600 text-white font-bold py-4 px-8 rounded-2xl text-lg"
        >
          <RotateCcw className="mr-3" />
          New Workout
        </Button>
      </div>
    </div>
  );
}
