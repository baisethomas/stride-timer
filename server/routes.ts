import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertWorkoutSessionSchema, insertWorkoutPreferencesSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Workout Sessions
  app.post("/api/workout-sessions", async (req, res) => {
    try {
      const sessionData = insertWorkoutSessionSchema.parse(req.body);
      const session = await storage.createWorkoutSession(sessionData);
      res.json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid session data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create workout session" });
      }
    }
  });

  app.get("/api/workout-sessions/:id", async (req, res) => {
    try {
      const session = await storage.getWorkoutSession(req.params.id);
      if (!session) {
        res.status(404).json({ message: "Workout session not found" });
        return;
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to get workout session" });
    }
  });

  app.patch("/api/workout-sessions/:id", async (req, res) => {
    try {
      const updates = insertWorkoutSessionSchema.partial().parse(req.body);
      const session = await storage.updateWorkoutSession(req.params.id, updates);
      if (!session) {
        res.status(404).json({ message: "Workout session not found" });
        return;
      }
      res.json(session);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid update data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update workout session" });
      }
    }
  });

  app.get("/api/workout-sessions", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : undefined;
      const sessions = await storage.getRecentWorkoutSessions(limit);
      res.json(sessions);
    } catch (error) {
      res.status(500).json({ message: "Failed to get workout sessions" });
    }
  });

  // Workout Preferences
  app.get("/api/preferences", async (req, res) => {
    try {
      const preferences = await storage.getWorkoutPreferences();
      if (!preferences) {
        // Return default preferences
        const defaultPreferences = {
          runDuration: 60,
          walkDuration: 30,
          totalRounds: 5,
          soundEnabled: true,
          vibrationEnabled: true,
        };
        res.json(defaultPreferences);
        return;
      }
      res.json(preferences);
    } catch (error) {
      res.status(500).json({ message: "Failed to get preferences" });
    }
  });

  app.post("/api/preferences", async (req, res) => {
    try {
      const preferencesData = insertWorkoutPreferencesSchema.parse(req.body);
      const preferences = await storage.updateWorkoutPreferences(preferencesData);
      res.json(preferences);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid preferences data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update preferences" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
