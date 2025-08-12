"use client";

import { ThemeProvider } from "@/providers/ThemeProvider";
import {
  Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts,
} from "@expo-google-fonts/inter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SecureStore from "expo-secure-store";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { DeviceEventEmitter } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 60 * 5, gcTime: 1000 * 60 * 10 } },
});

type StoredUser = {
  id: string;
  name?: string;
  email: string;
  goalMl: number;
  onboardingComplete?: boolean;
};

async function safeGet(key: string) {
  try {
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    "Inter-Regular": Inter_400Regular,
    "Inter-Medium": Inter_500Medium,
    "Inter-SemiBold": Inter_600SemiBold,
    "Inter-Bold": Inter_700Bold,
  });

  const [bootReady, setBootReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);

  // Boot: read token + user once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!fontsLoaded) return;
      const token = await safeGet("accessToken");
      const raw = await safeGet("user");
      const user: StoredUser | null = raw ? JSON.parse(raw) : null;
      if (!cancelled) {
        setSignedIn(!!token);
        setNeedsOnboarding(!!token && !user?.onboardingComplete);
        setBootReady(true);
        await SplashScreen.hideAsync();
      }
    })();
    return () => { cancelled = true; };
  }, [fontsLoaded]);

  // Live updates from signup/login/logout/onboarding
  useEffect(() => {
    const onChange = async () => {
      const token = await safeGet("accessToken");
      const raw = await safeGet("user");
      const user: StoredUser | null = raw ? JSON.parse(raw) : null;
      setSignedIn(!!token);
      setNeedsOnboarding(!!token && !user?.onboardingComplete);
    };
    const a = DeviceEventEmitter.addListener("auth:changed", onChange);
    const b = DeviceEventEmitter.addListener("user:updated", onChange);
    return () => { a.remove(); b.remove(); };
  }, []);

  if (!bootReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider>
            {/* PUBLIC stack (signed out) */}
            {!signedIn && (
              <Stack screenOptions={{ headerShown: false }} initialRouteName="auth/signup">
                <Stack.Screen name="auth/signup" />
                <Stack.Screen name="auth/login" />
              </Stack>
            )}

            {/* PRIVATE stack – must be signed in */}
            {signedIn && needsOnboarding && (
              <Stack screenOptions={{ headerShown: false }} initialRouteName="onboarding/index">
                <Stack.Screen name="onboarding/index" />
              </Stack>
            )}

            {signedIn && !needsOnboarding && (
              <Stack screenOptions={{ headerShown: false }} initialRouteName="(tabs)">
                <Stack.Screen name="(tabs)" />
              </Stack>
            )}

            <StatusBar style="auto" />
          </ThemeProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
