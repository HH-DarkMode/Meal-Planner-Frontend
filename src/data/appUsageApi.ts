import { apiFetch } from "./apiClient";
import type { StreakSummary } from "./mealPlanApi";

const appUsageApi = `${import.meta.env.VITE_BACKEND_URL}/api/activity`;

export type AppUsageStreak = StreakSummary;

export async function recordAppUsage(today: string): Promise<AppUsageStreak> {
  const params = new URLSearchParams({ today });
  const response = await apiFetch(`${appUsageApi}/use?${params}`, {
    method: "POST",
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error("App usage streak loading failed");
  }
  return (await response.json()) as AppUsageStreak;
}
