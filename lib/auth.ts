import * as SecureStore from "expo-secure-store";
import { DeviceEventEmitter } from "react-native";
import { api } from "./api";

type StoredUser = {
  id: string;
  name?: string;
  email: string;
  goalMl: number;
  onboardingComplete?: boolean;
};

type SignupBody = { name: string; email: string; password: string };
type SignupResp = { token: string; user: StoredUser };

type LoginBody = { email: string; password: string };
type LoginResp = { token: string; user: StoredUser };

export async function loginRequest(body: LoginBody) {
  const { data } = await api.post<LoginResp>("/auth/login", body);
  await Promise.all([
    SecureStore.setItemAsync("accessToken", data.token),
    SecureStore.setItemAsync("user", JSON.stringify(data.user)),
  ]);
  DeviceEventEmitter.emit("auth:changed"); 
  return data.user;
}

export async function signupRequest(body: SignupBody) {
  const { data } = await api.post<SignupResp>("/auth/signup", body);

  await Promise.all([
    SecureStore.setItemAsync("accessToken", data.token),
    SecureStore.setItemAsync("user", JSON.stringify(data.user)),
  ]);

  DeviceEventEmitter.emit("auth:changed"); 
  return data.user;
}
