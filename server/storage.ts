import { db } from "./db";
import { userStats, type UpsertStatsRequest, type UserStats } from "@shared/schema";

export interface IStorage {
  getStats(): Promise<UserStats>;
  upsertStats(updates: UpsertStatsRequest): Promise<UserStats>;
  resetStats(): Promise<void>;
}

const DEFAULT_STATS: Omit<UserStats, "id"> = {
  highScore: 0,
  bestStreak: 0,
  totalAttempted: 0,
  totalCorrect: 0,
  dailyChallengeDate: null,
  dailyChallengeCompleted: false,
  dailyChallengeScore: 0,
};

export class DatabaseStorage implements IStorage {
  async getStats(): Promise<UserStats> {
    const existing = await db.select().from(userStats).limit(1);
    if (existing.length > 0) return existing[0];

    const [created] = await db
      .insert(userStats)
      .values(DEFAULT_STATS)
      .returning();

    return created;
  }

  async upsertStats(updates: UpsertStatsRequest): Promise<UserStats> {
    const current = await this.getStats();

    const next: Omit<UserStats, "id"> = {
      highScore: updates.highScore ?? current.highScore,
      bestStreak: updates.bestStreak ?? current.bestStreak,
      totalAttempted: updates.totalAttempted ?? current.totalAttempted,
      totalCorrect: updates.totalCorrect ?? current.totalCorrect,
      dailyChallengeDate:
        updates.dailyChallengeDate === undefined
          ? current.dailyChallengeDate
          : updates.dailyChallengeDate,
      dailyChallengeCompleted:
        updates.dailyChallengeCompleted ?? current.dailyChallengeCompleted,
      dailyChallengeScore: updates.dailyChallengeScore ?? current.dailyChallengeScore,
    };

    const [result] = await db
      .update(userStats)
      .set(next)
      .where(userStats.id.eq(current.id))
      .returning();

    return result;
  }

  async resetStats(): Promise<void> {
    const current = await this.getStats();
    await db
      .update(userStats)
      .set(DEFAULT_STATS)
      .where(userStats.id.eq(current.id));
  }
}

export const storage = new DatabaseStorage();
