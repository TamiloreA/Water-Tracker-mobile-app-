import { api } from "./api";
export type TodaySummary = { total: number; goal: number; remaining: number; percentage: number };
export type WeeklyItem = { date: string; intake: number; goal: number; percentage: number };

export async function fetchToday(): Promise<TodaySummary> {
  const { data } = await api.get("/intake/today");
  return data.summary;
}
export async function fetchWeekly(): Promise<WeeklyItem[]> {
  const { data } = await api.get("/intake/weekly");
  return data.weekly; 
}
export async function addIntake(amountMl: number, source: "quick" | "manual" = "quick") {
  const { data } = await api.post("/intake", { amountMl, source });
  return data.summary as TodaySummary;
}
