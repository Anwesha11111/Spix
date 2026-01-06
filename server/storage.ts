import { db } from "./db";
import {
  modules,
  exercises,
  progress,
  type Module,
  type InsertModule,
  type Exercise,
  type InsertExercise,
  type Progress,
  type InsertProgress,
} from "@shared/schema";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // Modules
  getModules(): Promise<Module[]>;
  getModule(id: number): Promise<Module | undefined>;
  createModule(module: InsertModule): Promise<Module>;
  
  // Exercises
  getExercises(moduleId: number): Promise<Exercise[]>;
  getExercise(id: number): Promise<Exercise | undefined>;
  createExercise(exercise: InsertExercise): Promise<Exercise>;
  
  // Progress
  createProgress(entry: InsertProgress): Promise<Progress>;
  getUserProgress(userId: string): Promise<(Progress & { exercise: Exercise })[]>;
  getUserStats(userId: string): Promise<{ totalPracticed: number; averageScore: number; streakDays: number }>;
}

export class DatabaseStorage implements IStorage {
  async getModules(): Promise<Module[]> {
    return await db.select().from(modules).orderBy(modules.id);
  }

  async getModule(id: number): Promise<Module | undefined> {
    const [module] = await db.select().from(modules).where(eq(modules.id, id));
    return module;
  }

  async createModule(module: InsertModule): Promise<Module> {
    const [newModule] = await db.insert(modules).values(module).returning();
    return newModule;
  }

  async getExercises(moduleId: number): Promise<Exercise[]> {
    return await db.select().from(exercises).where(eq(exercises.moduleId, moduleId));
  }

  async getExercise(id: number): Promise<Exercise | undefined> {
    const [exercise] = await db.select().from(exercises).where(eq(exercises.id, id));
    return exercise;
  }

  async createExercise(exercise: InsertExercise): Promise<Exercise> {
    const [newExercise] = await db.insert(exercises).values(exercise).returning();
    return newExercise;
  }

  async createProgress(entry: InsertProgress): Promise<Progress> {
    const [newProgress] = await db.insert(progress).values(entry).returning();
    return newProgress;
  }

  async getUserProgress(userId: string): Promise<(Progress & { exercise: Exercise })[]> {
    const results = await db
      .select({
        progress: progress,
        exercise: exercises,
      })
      .from(progress)
      .innerJoin(exercises, eq(progress.exerciseId, exercises.id))
      .where(eq(progress.userId, userId))
      .orderBy(desc(progress.completedAt));

    return results.map(r => ({ ...r.progress, exercise: r.exercise }));
  }

  async getUserStats(userId: string): Promise<{ totalPracticed: number; averageScore: number; streakDays: number }> {
    const userProgress = await db
      .select()
      .from(progress)
      .where(eq(progress.userId, userId));

    if (userProgress.length === 0) {
      return { totalPracticed: 0, averageScore: 0, streakDays: 0 };
    }

    const totalPracticed = userProgress.length;
    const averageScore = Math.round(
      userProgress.reduce((acc, curr) => acc + curr.score, 0) / totalPracticed
    );

    // Simple streak calculation (mock for MVP, can be improved)
    const streakDays = 1; 

    return { totalPracticed, averageScore, streakDays };
  }
}

export const storage = new DatabaseStorage();
