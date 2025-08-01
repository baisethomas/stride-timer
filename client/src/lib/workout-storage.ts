interface WorkoutPreferences {
  runDuration: number;
  walkDuration: number;
  totalRounds: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}

interface WorkoutSession {
  id: string;
  runDuration: number;
  walkDuration: number;
  totalRounds: number;
  completedRounds: number;
  totalDuration: number;
  totalRunTime: number;
  totalWalkTime: number;
  completed: boolean;
  timestamp: number;
}

const PREFERENCES_KEY = 'runwalkrun_preferences';
const SESSIONS_KEY = 'runwalkrun_sessions';

export class WorkoutStorage {
  static getPreferences(): WorkoutPreferences {
    const stored = localStorage.getItem(PREFERENCES_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (error) {
        console.error('Failed to parse stored preferences:', error);
      }
    }
    
    // Return defaults
    return {
      runDuration: 60,
      walkDuration: 30,
      totalRounds: 5,
      soundEnabled: true,
      vibrationEnabled: true,
    };
  }

  static savePreferences(preferences: WorkoutPreferences): void {
    try {
      localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    } catch (error) {
      console.error('Failed to save preferences:', error);
    }
  }

  static getSessions(): WorkoutSession[] {
    const stored = localStorage.getItem(SESSIONS_KEY);
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (error) {
        console.error('Failed to parse stored sessions:', error);
      }
    }
    return [];
  }

  static saveSession(session: WorkoutSession): void {
    try {
      const sessions = this.getSessions();
      sessions.unshift(session); // Add to beginning
      
      // Keep only last 50 sessions
      const trimmedSessions = sessions.slice(0, 50);
      
      localStorage.setItem(SESSIONS_KEY, JSON.stringify(trimmedSessions));
    } catch (error) {
      console.error('Failed to save session:', error);
    }
  }

  static getLastSession(): WorkoutSession | null {
    const sessions = this.getSessions();
    return sessions.length > 0 ? sessions[0] : null;
  }

  static clearAllData(): void {
    localStorage.removeItem(PREFERENCES_KEY);
    localStorage.removeItem(SESSIONS_KEY);
  }
}
