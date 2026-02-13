import { z } from "zod";
import { upsertStatsSchema } from "./schema";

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
  stats: {
    get: {
      method: "GET" as const,
      path: "/api/stats" as const,
      responses: {
        200: z.object({
          id: z.number().int(),
          highScore: z.number().int(),
          bestStreak: z.number().int(),
          totalAttempted: z.number().int(),
          totalCorrect: z.number().int(),
          dailyChallengeDate: z.string().nullable(),
          dailyChallengeCompleted: z.boolean(),
          dailyChallengeScore: z.number().int(),
        }),
      },
    },
    upsert: {
      method: "PUT" as const,
      path: "/api/stats" as const,
      input: upsertStatsSchema,
      responses: {
        200: z.object({
          id: z.number().int(),
          highScore: z.number().int(),
          bestStreak: z.number().int(),
          totalAttempted: z.number().int(),
          totalCorrect: z.number().int(),
          dailyChallengeDate: z.string().nullable(),
          dailyChallengeCompleted: z.boolean(),
          dailyChallengeScore: z.number().int(),
        }),
        400: errorSchemas.validation,
      },
    },
    reset: {
      method: "POST" as const,
      path: "/api/stats/reset" as const,
      responses: {
        200: z.object({ ok: z.literal(true) }),
      },
    },
  },
};

export function buildUrl(
  path: string,
  params?: Record<string, string | number>,
): string {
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

export type GetStatsResponse = z.infer<typeof api.stats.get.responses[200]>;
export type UpsertStatsInput = z.infer<typeof api.stats.upsert.input>;
export type UpsertStatsResponse = z.infer<typeof api.stats.upsert.responses[200]>;
export type ResetStatsResponse = z.infer<typeof api.stats.reset.responses[200]>;
export type ValidationError = z.infer<typeof errorSchemas.validation>;
