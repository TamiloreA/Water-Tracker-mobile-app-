"use client"

import AsyncStorage from "@react-native-async-storage/async-storage"
import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import { useColorScheme } from "react-native"

interface Theme {
  background: string
  surface: string
  primary: string
  text: string
  textSecondary: string
  border: string
  success: string
  warning: string
  error: string
}

const lightTheme: Theme = {
  background: "#ffffff",
  surface: "#f8fafc",
  primary: "#3b82f6",
  text: "#1f2937",
  textSecondary: "#6b7280",
  border: "#e5e7eb",
  success: "#10b981",
  warning: "#f59e0b",
  error: "#ef4444",
}

const darkTheme: Theme = {
  background: "#0f172a",
  surface: "#1e293b",
  primary: "#60a5fa",
  text: "#f1f5f9",
  textSecondary: "#94a3b8",
  border: "#334155",
  success: "#34d399",
  warning: "#fbbf24",
  error: "#f87171",
}

interface ThemeContextType {
  colors: Theme
  isDark: boolean
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemColorScheme = useColorScheme()
  const [isDark, setIsDark] = useState(systemColorScheme === "dark")

  useEffect(() => {
    loadThemePreference()
  }, [])

  const loadThemePreference = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem("theme")
      if (savedTheme !== null) {
        setIsDark(savedTheme === "dark")
      }
    } catch (error) {
      console.error("Error loading theme preference:", error)
    }
  }

  const toggleTheme = async () => {
    const newTheme = !isDark
    setIsDark(newTheme)
    try {
      await AsyncStorage.setItem("theme", newTheme ? "dark" : "light")
    } catch (error) {
      console.error("Error saving theme preference:", error)
    }
  }

  const colors = isDark ? darkTheme : lightTheme

  return <ThemeContext.Provider value={{ colors, isDark, toggleTheme }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}
