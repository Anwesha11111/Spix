import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Import Auth and Chat models from integrations
export * from "./models/auth";
export * from "./models/chat";

// === TABLE DEFINITIONS ===

export const modules = pgTable("modules", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  difficulty: text("difficulty").notNull(), // 'beginner', 'intermediate', 'advanced'
  category: text("category").notNull(), // 'articulation', 'fluency', 'voice'
  createdAt: timestamp("created_at").defaultNow(),
});

export const exercises = pgTable("exercises", {
  id: serial("id").primaryKey(),
  moduleId: integer("module_id").references(() => modules.id),
  title: text("title").notNull(),
  content: text("content").notNull(), // The text to read
  tips: text("tips"), // Pronunciation tips
  createdAt: timestamp("created_at").defaultNow(),
});

export const progress = pgTable("progress", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull(), // Matches Replit Auth user ID (string)
  exerciseId: integer("exercise_id").references(() => exercises.id),
  score: integer("score").notNull(), // 0-100 accuracy
  duration: integer("duration"), // Time taken in seconds
  mistakes: jsonb("mistakes"), // Array of words missed
  completedAt: timestamp("completed_at").defaultNow(),
});

// === RELATIONS ===

export const modulesRelations = relations(modules, ({ many }) => ({
  exercises: many(exercises),
}));

export const exercisesRelations = relations(exercises, ({ one }) => ({
  module: one(modules, {
    fields: [exercises.moduleId],
    references: [modules.id],
  }),
}));

export const progressRelations = relations(progress, ({ one }) => ({
  exercise: one(exercises, {
    fields: [progress.exerciseId],
    references: [exercises.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertModuleSchema = createInsertSchema(modules).omit({ id: true, createdAt: true });
export const insertExerciseSchema = createInsertSchema(exercises).omit({ id: true, createdAt: true });
export const insertProgressSchema = createInsertSchema(progress).omit({ id: true, completedAt: true });

// === EXPLICIT API CONTRACT TYPES ===

export type Module = typeof modules.$inferSelect;
export type InsertModule = z.infer<typeof insertModuleSchema>;

export type Exercise = typeof exercises.$inferSelect;
export type InsertExercise = z.infer<typeof insertExerciseSchema>;

export type Progress = typeof progress.$inferSelect;
export type InsertProgress = z.infer<typeof insertProgressSchema>;

// API Request/Response Types
export type CreateProgressRequest = InsertProgress;
export type GenerateExerciseRequest = {
  topic: string;
  difficulty: string;
};

