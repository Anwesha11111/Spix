import { z } from 'zod';
import { 
  insertModuleSchema, 
  insertExerciseSchema, 
  insertProgressSchema,
  modules,
  exercises,
  progress 
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  modules: {
    list: {
      method: 'GET' as const,
      path: '/api/modules',
      responses: {
        200: z.array(z.custom<typeof modules.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/modules/:id',
      responses: {
        200: z.custom<typeof modules.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  exercises: {
    list: {
      method: 'GET' as const,
      path: '/api/modules/:moduleId/exercises',
      responses: {
        200: z.array(z.custom<typeof exercises.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/exercises/:id',
      responses: {
        200: z.custom<typeof exercises.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    generate: {
      method: 'POST' as const,
      path: '/api/exercises/generate',
      input: z.object({
        topic: z.string(),
        difficulty: z.string(),
        moduleId: z.number().optional(),
      }),
      responses: {
        201: z.custom<typeof exercises.$inferSelect>(),
        500: errorSchemas.internal,
      },
    },
  },
  progress: {
    create: {
      method: 'POST' as const,
      path: '/api/progress',
      input: insertProgressSchema,
      responses: {
        201: z.custom<typeof progress.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/progress',
      responses: {
        200: z.array(z.custom<typeof progress.$inferSelect & { exercise: typeof exercises.$inferSelect }>()),
      },
    },
    stats: {
      method: 'GET' as const,
      path: '/api/progress/stats',
      responses: {
        200: z.object({
          totalPracticed: z.number(),
          averageScore: z.number(),
          streakDays: z.number(),
        }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
