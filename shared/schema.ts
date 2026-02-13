import { pgTable, serial, text, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// =====================================================
// MathSprint India — Shared schema + explicit API types
// =====================================================

export const userStats = pgTable("user_stats", {
  id: serial("id").primaryKey(),
  highScore: integer("high_score").notNull().default(0),
  bestStreak: integer("best_streak").notNull().default(0),
  totalAttempted: integer("total_attempted").notNull().default(0),
  totalCorrect: integer("total_correct").notNull().default(0),
  dailyChallengeDate: text("daily_challenge_date"),
  dailyChallengeCompleted: boolean("daily_challenge_completed").notNull().default(false),
  dailyChallengeScore: integer("daily_challenge_score").notNull().default(0),
});

export const insertUserStatsSchema = createInsertSchema(userStats).omit({
  id: true,
});

// -----------------
// Base Types
// -----------------
export type UserStats = typeof userStats.$inferSelect;
export type InsertUserStats = z.infer<typeof insertUserStatsSchema>;

// -----------------
// App Domain Types
// -----------------
export type Difficulty = "beginner" | "intermediate" | "advanced";

export type Mode =
  | "practice"
  | "daily_challenge"
  | "speed_test"
  | "topic_practice";

export type Topic =
  | "addition"
  | "subtraction"
  | "multiplication"
  | "division"
  | "percentage"
  | "square"
  | "cube"
  | "average"
  | "ratio"
  | "simplification"
  | "bodmas";

export type OperationSymbol = "+" | "-" | "×" | "÷";

export type QuestionKind =
  | "arithmetic"
  | "percentage"
  | "square"
  | "cube"
  | "average"
  | "ratio"
  | "simplification"
  | "bodmas";

export type OptionKey = "A" | "B" | "C" | "D";

export interface QuestionOption {
  key: OptionKey;
  value: number;
}

export interface Question {
  id: string;
  kind: QuestionKind;
  difficulty: Difficulty;
  topic: Topic;
  prompt: string;
  options: QuestionOption[];
  correctKey: OptionKey;
  explanation?: string;
  timeLimitSeconds: number;
}

export interface SessionSummary {
  mode: Mode;
  difficulty: Difficulty;
  topic?: Topic;
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  accuracy: number; // 0-100
  score: number;
  bestStreak: number;
  durationSeconds: number;
}

// -----------------
// Explicit API Contract Types
// -----------------
export type GetStatsResponse = UserStats;

export type UpsertStatsRequest = {
  highScore?: number;
  bestStreak?: number;
  totalAttempted?: number;
  totalCorrect?: number;
  dailyChallengeDate?: string | null;
  dailyChallengeCompleted?: boolean;
  dailyChallengeScore?: number;
};

export type UpsertStatsResponse = UserStats;

export type ResetStatsResponse = { ok: true };

// -----------------
// Zod schemas (for routes.ts)
// -----------------
export const difficultySchema = z.enum(["beginner", "intermediate", "advanced"]);
export const modeSchema = z.enum([
  "practice",
  "daily_challenge",
  "speed_test",
  "topic_practice",
]);
export const topicSchema = z.enum([
  "addition",
  "subtraction",
  "multiplication",
  "division",
  "percentage",
  "square",
  "cube",
  "average",
  "ratio",
  "simplification",
  "bodmas",
]);

export const upsertStatsSchema = z
  .object({
    highScore: z.number().int().min(0).optional(),
    bestStreak: z.number().int().min(0).optional(),
    totalAttempted: z.number().int().min(0).optional(),
    totalCorrect: z.number().int().min(0).optional(),
    dailyChallengeDate: z.string().nullable().optional(),
    dailyChallengeCompleted: z.boolean().optional(),
    dailyChallengeScore: z.number().int().min(0).optional(),
  })
  .strict();
