import { type WorkoutSession, type InsertWorkoutSession, type WorkoutPreferences, type InsertWorkoutPreferences } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Workout Sessions
  createWorkoutSession(session: InsertWorkoutSession): Promise<WorkoutSession>;
  getWorkoutSession(id: string): Promise<WorkoutSession | undefined>;
  updateWorkoutSession(id: string, updates: Partial<InsertWorkoutSession>): Promise<WorkoutSession | undefined>;
  getRecentWorkoutSessions(limit?: number): Promise<WorkoutSession[]>;
  
  // Workout Preferences
  getWorkoutPreferences(): Promise<WorkoutPreferences | undefined>;
  updateWorkoutPreferences(preferences: InsertWorkoutPreferences): Promise<WorkoutPreferences>;
}

export class MemStorage implements IStorage {
  private sessions: Map<string, WorkoutSession>;
  private preferences: WorkoutPreferences | undefined;

  constructor() {
    this.sessions = new Map();
    this.preferences = undefined;
  }

  async createWorkoutSession(insertSession: InsertWorkoutSession): Promise<WorkoutSession> {
    const id = randomUUID();
    const session: WorkoutSession = { 
      ...insertSession, 
      id,
      createdAt: new Date()
    };
    this.sessions.set(id, session);
    return session;
  }

  async getWorkoutSession(id: string): Promise<WorkoutSession | undefined> {
    return this.sessions.get(id);
  }

  async updateWorkoutSession(id: string, updates: Partial<InsertWorkoutSession>): Promise<WorkoutSession | undefined> {
    const session = this.sessions.get(id);
    if (!session) return undefined;
    
    const updatedSession = { ...session, ...updates };
    this.sessions.set(id, updatedSession);
    return updatedSession;
  }

  async getRecentWorkoutSessions(limit = 10): Promise<WorkoutSession[]> {
    return Array.from(this.sessions.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, limit);
  }

  async getWorkoutPreferences(): Promise<WorkoutPreferences | undefined> {
    return this.preferences;
  }

  async updateWorkoutPreferences(preferences: InsertWorkoutPreferences): Promise<WorkoutPreferences> {
    const id = this.preferences?.id || randomUUID();
    this.preferences = {
      ...preferences,
      id,
      updatedAt: new Date()
    };
    return this.preferences;
  }
}

export const storage = new MemStorage();
