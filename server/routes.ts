import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

function zodToValidation(err: z.ZodError) {
  const first = err.errors[0];
  return {
    message: first?.message ?? "Invalid request",
    field: first?.path?.length ? first.path.join(".") : undefined,
  };
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  app.get(api.stats.get.path, async (_req, res) => {
    const stats = await storage.getStats();
    return res.json(stats);
  });

  app.put(api.stats.upsert.path, async (req, res) => {
    try {
      const input = api.stats.upsert.input.parse(req.body);
      const updated = await storage.upsertStats(input);
      return res.status(200).json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json(zodToValidation(err));
      }
      throw err;
    }
  });

  app.post(api.stats.reset.path, async (_req, res) => {
    await storage.resetStats();
    return res.status(200).json({ ok: true });
  });

  return httpServer;
}
