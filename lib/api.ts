import axios from "axios";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

const LOCAL_DEFAULT = Platform.OS === "android" ? "http://10.0.2.2:4000" : "http://localhost:4000";
export const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_BASE || LOCAL_DEFAULT,
  timeout: 15000,
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync("accessToken").catch(() => null);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
