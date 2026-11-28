import { apiFetch } from "./apiClient";

const appUsageApi = `${import.meta.env.VITE_BACKEND_URL}/api/activity`;

export type AppUsageStreak = {
  current: number;
  longest: number;
};

export async function recordAppUsage(): Promise<AppUsageStreak> {
  const response = await apiFetch(`${appUsageApi}/use`, {
    method: "POST",
    credentials: "include",
  });
  if (!response.ok) {
    throw new Error("App usage streak loading failed");
  }
  return (await response.json()) as AppUsageStreak;
}
