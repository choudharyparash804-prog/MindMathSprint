import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, type GetStatsResponse, type UpsertStatsInput } from "@shared/routes";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useStats() {
  return useQuery({
    queryKey: [api.stats.get.path],
    queryFn: async (): Promise<GetStatsResponse> => {
      const res = await fetch(api.stats.get.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stats");
      const json = await res.json();
      return parseWithLogging(api.stats.get.responses[200], json, "stats.get");
    },
  });
}

export function useUpsertStats() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (updates: UpsertStatsInput) => {
      const validated = api.stats.upsert.input.parse(updates);
      const res = await fetch(api.stats.upsert.path, {
        method: api.stats.upsert.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const errJson = await res.json();
          const parsed = parseWithLogging(api.stats.upsert.responses[400], errJson, "stats.upsert.400");
          throw new Error(parsed.message);
        }
        throw new Error("Failed to save stats");
      }
      const json = await res.json();
      return parseWithLogging(api.stats.upsert.responses[200], json, "stats.upsert.200");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.stats.get.path] });
    },
  });
}

export function useResetStats() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.stats.reset.path, {
        method: api.stats.reset.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to reset stats");
      const json = await res.json();
      return parseWithLogging(api.stats.reset.responses[200], json, "stats.reset");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.stats.get.path] });
    },
  });
}
