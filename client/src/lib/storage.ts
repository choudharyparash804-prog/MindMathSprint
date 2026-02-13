import type { GetStatsResponse, UpsertStatsInput } from "@shared/routes";

const LS_STATS = "mathsprint:stats:v1";

export function loadLocalStats(): GetStatsResponse | null {
  try {
    const raw = localStorage.getItem(LS_STATS);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GetStatsResponse;
    return parsed;
  } catch {
    return null;
  }
}

export function saveLocalStats(stats: GetStatsResponse) {
  try {
    localStorage.setItem(LS_STATS, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function mergeStats(current: GetStatsResponse, updates: UpsertStatsInput): GetStatsResponse {
  return {
    ...current,
    ...updates,
    dailyChallengeDate:
      updates.dailyChallengeDate === undefined ? current.dailyChallengeDate : updates.dailyChallengeDate,
    dailyChallengeCompleted:
      updates.dailyChallengeCompleted === undefined
        ? current.dailyChallengeCompleted
        : updates.dailyChallengeCompleted,
    dailyChallengeScore:
      updates.dailyChallengeScore === undefined ? current.dailyChallengeScore : updates.dailyChallengeScore,
  };
}
