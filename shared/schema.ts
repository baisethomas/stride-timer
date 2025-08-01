import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const workoutSessions = pgTable("workout_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  runDuration: integer("run_duration").notNull(),
  walkDuration: integer("walk_duration").notNull(),
  totalRounds: integer("total_rounds").notNull(),
  completedRounds: integer("completed_rounds").notNull(),
  totalDuration: integer("total_duration").notNull(), // in seconds
  totalRunTime: integer("total_run_time").notNull(), // in seconds
  totalWalkTime: integer("total_walk_time").notNull(), // in seconds
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().default(sql`now()`),
});

export const workoutPreferences = pgTable("workout_preferences", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  runDuration: integer("run_duration").notNull().default(60),
  walkDuration: integer("walk_duration").notNull().default(30),
  totalRounds: integer("total_rounds").notNull().default(5),
  soundEnabled: boolean("sound_enabled").notNull().default(true),
  vibrationEnabled: boolean("vibration_enabled").notNull().default(true),
  updatedAt: timestamp("updated_at").notNull().default(sql`now()`),
});

export const insertWorkoutSessionSchema = createInsertSchema(workoutSessions).omit({
  id: true,
  createdAt: true,
});

export const insertWorkoutPreferencesSchema = createInsertSchema(workoutPreferences).omit({
  id: true,
  updatedAt: true,
});

export type WorkoutSession = typeof workoutSessions.$inferSelect;
export type InsertWorkoutSession = z.infer<typeof insertWorkoutSessionSchema>;
export type WorkoutPreferences = typeof workoutPreferences.$inferSelect;
export type InsertWorkoutPreferences = z.infer<typeof insertWorkoutPreferencesSchema>;
