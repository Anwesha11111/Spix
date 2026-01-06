import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);
  
  // Register AI Routes
  registerChatRoutes(app);
  registerImageRoutes(app);

  // === APP ROUTES ===

  // Modules
  app.get(api.modules.list.path, async (req, res) => {
    const modules = await storage.getModules();
    res.json(modules);
  });

  app.get(api.modules.get.path, async (req, res) => {
    const module = await storage.getModule(Number(req.params.id));
    if (!module) return res.status(404).json({ message: "Module not found" });
    res.json(module);
  });

  // Exercises
  app.get(api.exercises.list.path, async (req, res) => {
    const moduleId = Number(req.params.moduleId);
    const exercises = await storage.getExercises(moduleId);
    res.json(exercises);
  });

  app.get(api.exercises.get.path, async (req, res) => {
    const exercise = await storage.getExercise(Number(req.params.id));
    if (!exercise) return res.status(404).json({ message: "Exercise not found" });
    res.json(exercise);
  });

  // AI Exercise Generation
  app.post(api.exercises.generate.path, isAuthenticated, async (req, res) => {
    try {
      const { topic, difficulty, moduleId } = req.body;
      
      const completion = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [
          {
            role: "system",
            content: "You are a speech therapist. Generate a practice exercise with a Title, Content (text to read, 2-3 sentences), and Tips (pronunciation advice). Return JSON."
          },
          {
            role: "user",
            content: `Create a ${difficulty} level speech exercise about ${topic}.`
          }
        ],
        response_format: { type: "json_object" }
      });

      const result = JSON.parse(completion.choices[0].message.content || "{}");
      
      // If moduleId is provided, save it
      let savedExercise;
      if (moduleId) {
        savedExercise = await storage.createExercise({
          moduleId,
          title: result.Title || "AI Exercise",
          content: result.Content || "",
          tips: result.Tips || ""
        });
      }

      res.status(201).json(savedExercise || result);
    } catch (err) {
      console.error("AI Gen Error:", err);
      res.status(500).json({ message: "Failed to generate exercise" });
    }
  });

  // Progress
  app.post(api.progress.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.progress.create.input.parse(req.body);
      const progress = await storage.createProgress(input);
      res.status(201).json(progress);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.progress.list.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const progress = await storage.getUserProgress(userId);
    res.json(progress);
  });

  app.get(api.progress.stats.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const stats = await storage.getUserStats(userId);
    res.json(stats);
  });

  // Seed Data
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existing = await storage.getModules();
  if (existing.length === 0) {
    const mod1 = await storage.createModule({
      title: "Articulation Basics",
      description: "Practice clear pronunciation of common sounds.",
      difficulty: "beginner",
      category: "articulation"
    });
    
    await storage.createExercise({
      moduleId: mod1.id,
      title: "The 'S' Sound",
      content: "Sally sells seashells by the seashore. The sun shines softly on the sand.",
      tips: "Keep your tongue behind your teeth. Don't let air escape from the sides."
    });

    await storage.createExercise({
      moduleId: mod1.id,
      title: "The 'R' Sound",
      content: "Red roses grow in the round garden. Rabbits run rapidly around the river.",
      tips: "Curl your tongue back slightly. Round your lips for the start of the sound."
    });

    const mod2 = await storage.createModule({
      title: "Fluency & Pacing",
      description: "Improve reading speed and rhythm.",
      difficulty: "intermediate",
      category: "fluency"
    });

    await storage.createExercise({
      moduleId: mod2.id,
      title: "Pause and Breath",
      content: "Take a deep breath. [pause] Speak clearly. [pause] Let your voice flow naturally.",
      tips: "Pause at the brackets. Breathe deeply before starting."
    });
  }
}
