import { api } from "@/lib/api";
import * as SecureStore from "expo-secure-store";
import { DeviceEventEmitter } from "react-native";

type OnboardingBody = {
  name?: string;
  age?: number;
  gender?: "male" | "female" | "other";
  weightKg?: number;
  heightCm?: number;
  activityLevel?: "sedentary" | "light" | "moderate" | "active" | "very-active";
  goalType: "recommended" | "who" | "custom";
  customGoalMl?: number;
};

type StoredUser = {
  id: string;
  name?: string;
  email: string;
  goalMl: number;
  onboardingComplete?: boolean;
};

type OnboardingResp = { user: StoredUser };

export async function completeOnboardingRequest(body: OnboardingBody) {
  const token = await SecureStore.getItemAsync("accessToken");
  if (!token) throw new Error("Not authenticated");

  const { data } = await api.put<OnboardingResp>("/users/onboarding", body, {
    headers: { Authorization: `Bearer ${token}` },
  });

  await SecureStore.setItemAsync("user", JSON.stringify(data.user));
  DeviceEventEmitter.emit("user:updated");
  return data.user;
}
