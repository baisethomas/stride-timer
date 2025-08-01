import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Pause, Play, Square, SkipForward } from "lucide-react";
import { useWorkout } from "@/hooks/use-workout";
import { useAudio } from "@/hooks/use-audio";

interface WorkoutConfig {
  runDuration: number;
  walkDuration: number;
  totalRounds: number;
}

export default function Workout() {
  const [, setLocation] = useLocation();
  const [config, setConfig] = useState<WorkoutConfig | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const {
    currentPhase,
    timeRemaining,
    currentRound,
    isActive,
    progress,
    togglePause,
    skipPhase,
    stopWorkout,
    initializeWorkout,
  } = useWorkout();

  const { playPhaseTransition, playCountdown } = useAudio();

  // Load workout config from localStorage
  useEffect(() => {
    const savedConfig = localStorage.getItem('workoutConfig');
    if (savedConfig) {
      const parsedConfig = JSON.parse(savedConfig) as WorkoutConfig;
      setConfig(parsedConfig);
      initializeWorkout(parsedConfig);
    } else {
      // No config found, redirect to home
      setLocation('/');
    }
  }, [initializeWorkout, setLocation]);

  // Handle countdown timer
  useEffect(() => {
    if (isActive && timeRemaining > 0 && config) {
      intervalRef.current = setTimeout(() => {
        // Check if we need to play countdown sound
        if (timeRemaining <= 3 && timeRemaining > 0) {
          playCountdown();
        }
        
        // Handle phase transition
        if (timeRemaining === 1) {
          playPhaseTransition();
          // Vibrate on phase change
          if ('vibrate' in navigator) {
            navigator.vibrate([200, 100, 200]);
          }
        }
      }, 1000);
    }

    return () => {
      if (intervalRef.current) {
        clearTimeout(intervalRef.current);
      }
    };
  }, [isActive, timeRemaining, config, playCountdown, playPhaseTransition]);

  const handleStop = () => {
    stopWorkout();
    // Navigate to summary with current progress
    const sessionData = {
      runDuration: config?.runDuration || 0,
      walkDuration: config?.walkDuration || 0,
      totalRounds: config?.totalRounds || 0,
      completedRounds: currentRound,
      totalDuration: 0, // Will be calculated in summary
      totalRunTime: 0, // Will be calculated in summary
      totalWalkTime: 0, // Will be calculated in summary
      completed: false,
    };
    
    localStorage.setItem('currentSession', JSON.stringify(sessionData));
    setLocation('/summary/current');
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getNextPhase = () => {
    if (!config) return "";
    
    if (currentPhase === 'run') {
      return `Walk ${config.walkDuration}s`;
    } else {
      if (currentRound < config.totalRounds) {
        return `Run ${config.runDuration}s`;
      } else {
        return "Finish!";
      }
    }
  };

  const strokeDashoffset = progress ? 283 - (progress * 283) : 283;

  if (!config) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl">Loading workout...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col workout-screen">
      {/* Minimal Header */}
      <header className="bg-card-dark px-6 py-3 flex justify-between items-center">
        <Button
          onClick={togglePause}
          className="w-10 h-10 bg-gray-700 hover:bg-gray-600 rounded-lg p-0"
        >
          {isActive ? <Pause className="text-lg" /> : <Play className="text-lg" />}
        </Button>
        <div className="text-center">
          <span className="text-sm text-gray-400">Round</span>
          <span className="text-xl font-bold ml-2">{currentRound}</span>
          <span className="text-gray-400">/</span>
          <span className="text-xl font-bold">{config.totalRounds}</span>
        </div>
        <Button
          onClick={handleStop}
          className="w-10 h-10 bg-red-600 hover:bg-red-700 rounded-lg p-0"
        >
          <Square className="text-lg" />
        </Button>
      </header>

      {/* Phase Indicator */}
      <div className={`phase-indicator transition-colors duration-500 px-6 py-4 ${
        currentPhase === 'run' ? 'bg-run' : 'bg-walk'
      }`}>
        <div className="flex items-center justify-center space-x-3">
          <i className={`fas ${currentPhase === 'run' ? 'fa-running' : 'fa-walking'} text-2xl`}></i>
          <span className="text-2xl font-bold uppercase tracking-wide">
            {currentPhase === 'run' ? 'Running' : 'Walking'}
          </span>
        </div>
      </div>

      {/* Main Timer Display */}
      <main className="flex-1 flex items-center justify-center px-6">
        <div className="text-center">
          {/* Circular Progress Ring */}
          <div className="relative w-80 h-80 mx-auto mb-8">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              {/* Background circle */}
              <circle cx="50" cy="50" r="45" stroke="rgba(255,255,255,0.1)" strokeWidth="3" fill="none"/>
              {/* Progress circle */}
              <circle 
                cx="50" 
                cy="50" 
                r="45" 
                stroke="currentColor" 
                strokeWidth="4" 
                fill="none" 
                strokeDasharray="283" 
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round" 
                className={`transition-all duration-1000 ${
                  currentPhase === 'run' ? 'text-run' : 'text-walk'
                }`}
              />
            </svg>
            {/* Timer Text */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-8xl font-mono font-bold">{formatTime(timeRemaining)}</span>
            </div>
          </div>

          {/* Next Phase Preview */}
          <div className="text-gray-400 text-lg">
            <span>Next: </span>
            <span className={`font-semibold ${
              currentPhase === 'run' ? 'text-walk' : 'text-run'
            }`}>
              {getNextPhase()}
            </span>
          </div>
        </div>
      </main>

      {/* Control Buttons */}
      <div className="p-6 flex space-x-4">
        <Button
          onClick={togglePause}
          className="flex-1 bg-gray-700 hover:bg-gray-600 text-white font-bold py-4 px-6 rounded-2xl text-lg"
        >
          {isActive ? <Pause className="mr-2" /> : <Play className="mr-2" />}
          <span>{isActive ? 'Pause' : 'Resume'}</span>
        </Button>
        <Button
          onClick={skipPhase}
          className="bg-control hover:bg-control/80 text-white font-bold py-4 px-6 rounded-2xl text-lg"
        >
          <SkipForward className="mr-2" />
          Skip
        </Button>
      </div>
    </div>
  );
}
