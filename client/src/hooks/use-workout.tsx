import { useState, useCallback, useRef, useEffect } from "react";

interface WorkoutConfig {
  runDuration: number;
  walkDuration: number;
  totalRounds: number;
}

type Phase = 'run' | 'walk';

interface WorkoutState {
  currentPhase: Phase;
  timeRemaining: number;
  currentRound: number;
  isActive: boolean;
  progress: number;
}

export function useWorkout() {
  const [state, setState] = useState<WorkoutState>({
    currentPhase: 'run',
    timeRemaining: 60,
    currentRound: 1,
    isActive: false,
    progress: 0,
  });

  const configRef = useRef<WorkoutConfig | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const phaseStartTimeRef = useRef<number>(0);

  const initializeWorkout = useCallback((config: WorkoutConfig) => {
    configRef.current = config;
    setState({
      currentPhase: 'run',
      timeRemaining: config.runDuration,
      currentRound: 1,
      isActive: true,
      progress: 0,
    });
    startTimeRef.current = Date.now();
    phaseStartTimeRef.current = Date.now();
    
    // Start the timer
    startTimer();
  }, []);

  const startTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      setState(prevState => {
        if (!prevState.isActive || !configRef.current) {
          return prevState;
        }

        const newTimeRemaining = prevState.timeRemaining - 1;
        const currentPhaseDuration = prevState.currentPhase === 'run' 
          ? configRef.current.runDuration 
          : configRef.current.walkDuration;
        
        const newProgress = 1 - (newTimeRemaining / currentPhaseDuration);

        // Phase transition
        if (newTimeRemaining <= 0) {
          // Determine next phase and round
          let nextPhase: Phase;
          let nextRound = prevState.currentRound;
          let nextTimeRemaining: number;

          if (prevState.currentPhase === 'run') {
            // Switch to walk
            nextPhase = 'walk';
            nextTimeRemaining = configRef.current.walkDuration;
          } else {
            // Switch to run, increment round
            nextPhase = 'run';
            nextRound = prevState.currentRound + 1;
            nextTimeRemaining = configRef.current.runDuration;
          }

          // Check if workout is complete
          if (nextRound > configRef.current.totalRounds) {
            // Workout complete
            return {
              ...prevState,
              isActive: false,
              timeRemaining: 0,
              progress: 1,
            };
          }

          phaseStartTimeRef.current = Date.now();
          
          return {
            ...prevState,
            currentPhase: nextPhase,
            timeRemaining: nextTimeRemaining,
            currentRound: nextRound,
            progress: 0,
          };
        }

        return {
          ...prevState,
          timeRemaining: newTimeRemaining,
          progress: newProgress,
        };
      });
    }, 1000);
  }, []);

  const togglePause = useCallback(() => {
    setState(prevState => {
      const newIsActive = !prevState.isActive;
      
      if (newIsActive) {
        startTimer();
      } else if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      
      return {
        ...prevState,
        isActive: newIsActive,
      };
    });
  }, [startTimer]);

  const skipPhase = useCallback(() => {
    setState(prevState => {
      if (!configRef.current) return prevState;

      let nextPhase: Phase;
      let nextRound = prevState.currentRound;
      let nextTimeRemaining: number;

      if (prevState.currentPhase === 'run') {
        nextPhase = 'walk';
        nextTimeRemaining = configRef.current.walkDuration;
      } else {
        nextPhase = 'run';
        nextRound = prevState.currentRound + 1;
        nextTimeRemaining = configRef.current.runDuration;
      }

      // Check if workout would be complete
      if (nextRound > configRef.current.totalRounds) {
        return {
          ...prevState,
          isActive: false,
          timeRemaining: 0,
          progress: 1,
        };
      }

      phaseStartTimeRef.current = Date.now();

      return {
        ...prevState,
        currentPhase: nextPhase,
        timeRemaining: nextTimeRemaining,
        currentRound: nextRound,
        progress: 0,
      };
    });
  }, []);

  const stopWorkout = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    
    setState(prevState => ({
      ...prevState,
      isActive: false,
    }));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    ...state,
    initializeWorkout,
    togglePause,
    skipPhase,
    stopWorkout,
  };
}
