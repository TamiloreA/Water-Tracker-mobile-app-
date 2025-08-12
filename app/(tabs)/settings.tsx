"use client"

import { useTheme } from "@/providers/ThemeProvider"
import { Ionicons } from "@expo/vector-icons"
import { useState } from "react"
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native"
import Animated, { FadeInDown } from "react-native-reanimated"
import { SafeAreaView } from "react-native-safe-area-context"

export default function SettingsScreen() {
  const { colors, isDark, toggleTheme } = useTheme()
  const [notifications, setNotifications] = useState(true)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [reminderInterval, setReminderInterval] = useState(2)
  const [dailyGoal, setDailyGoal] = useState(2500)

  const settingSections = [
    {
      title: "Notifications",
      items: [
        {
          icon: "notifications",
          title: "Push Notifications",
          subtitle: "Receive hydration reminders",
          type: "switch",
          value: notifications,
          onToggle: setNotifications,
        },
        {
          icon: "volume-high",
          title: "Sound Alerts",
          subtitle: "Play sound with notifications",
          type: "switch",
          value: soundEnabled,
          onToggle: setSoundEnabled,
          disabled: !notifications,
        },
        {
          icon: "time",
          title: "Reminder Interval",
          subtitle: `Every ${reminderInterval} hours`,
          type: "action",
          onPress: () => {
            Alert.alert("Reminder Interval", "Choose how often you want to be reminded", [
              { text: "Every 1 hour", onPress: () => setReminderInterval(1) },
              { text: "Every 2 hours", onPress: () => setReminderInterval(2) },
              { text: "Every 3 hours", onPress: () => setReminderInterval(3) },
              { text: "Every 4 hours", onPress: () => setReminderInterval(4) },
              { text: "Cancel", style: "cancel" },
            ])
          },
        },
      ],
    },
    {
      title: "Appearance",
      items: [
        {
          icon: isDark ? "moon" : "sunny",
          title: "Dark Mode",
          subtitle: "Switch to dark theme",
          type: "switch",
          value: isDark,
          onToggle: toggleTheme,
        },
        {
          icon: "color-palette",
          title: "Theme Color",
          subtitle: "Ocean Blue",
          type: "action",
          onPress: () => {
            Alert.alert("Theme Color", "Color customization coming soon!")
          },
        },
      ],
    },
    {
      title: "Hydration Goals",
      items: [
        {
          icon: "flag",
          title: "Daily Goal",
          subtitle: `${dailyGoal}ml`,
          type: "action",
          onPress: () => {
            Alert.alert("Daily Goal", "Set your daily hydration target", [
              { text: "2000ml", onPress: () => setDailyGoal(2000) },
              { text: "2500ml", onPress: () => setDailyGoal(2500) },
              { text: "3000ml", onPress: () => setDailyGoal(3000) },
              { text: "3500ml", onPress: () => setDailyGoal(3500) },
              { text: "Cancel", style: "cancel" },
            ])
          },
        },
        {
          icon: "scale",
          title: "Measurement Unit",
          subtitle: "Milliliters (ml)",
          type: "action",
          onPress: () => {
            Alert.alert("Measurement Unit", "Unit customization coming soon!")
          },
        },
        {
          icon: "add-circle",
          title: "Quick Add Amounts",
          subtitle: "Customize quick add buttons",
          type: "action",
          onPress: () => {
            Alert.alert("Quick Add", "Button customization coming soon!")
          },
        },
      ],
    },
    {
      title: "Account",
      items: [
        {
          icon: "person",
          title: "Profile",
          subtitle: "Manage your profile information",
          type: "action",
          onPress: () => {
            Alert.alert("Profile", "Profile management coming soon!")
          },
        },
        {
          icon: "cloud-download",
          title: "Export Data",
          subtitle: "Download your hydration data",
          type: "action",
          onPress: () => {
            Alert.alert("Export Data", "Data export coming soon!")
          },
        },
        {
          icon: "shield-checkmark",
          title: "Privacy",
          subtitle: "Privacy settings and data usage",
          type: "action",
          onPress: () => {
            Alert.alert("Privacy", "Privacy settings coming soon!")
          },
        },
      ],
    },
    {
      title: "Support",
      items: [
        {
          icon: "help-circle",
          title: "Help & FAQ",
          subtitle: "Get help and find answers",
          type: "action",
          onPress: () => {
            Alert.alert("Help", "Help center coming soon!")
          },
        },
        {
          icon: "mail",
          title: "Contact Support",
          subtitle: "Get in touch with our team",
          type: "action",
          onPress: () => {
            Alert.alert("Contact", "Support contact coming soon!")
          },
        },
        {
          icon: "star",
          title: "Rate App",
          subtitle: "Rate us on the App Store",
          type: "action",
          onPress: () => {
            Alert.alert("Rate App", "Thank you for your support!")
          },
        },
      ],
    },
  ]

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Settings</Text>
        </View>

        {/* Profile Card */}
        <Animated.View
          entering={FadeInDown.delay(100)}
          style={[styles.profileCard, { backgroundColor: colors.surface }]}
        >
          <View style={[styles.avatar, { backgroundColor: colors.primary + "20" }]}>
            <Ionicons name="person" size={32} color={colors.primary} />
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, { color: colors.text }]}>Welcome Back!</Text>
            <Text style={[styles.profileEmail, { color: colors.textSecondary }]}>
              Keep up the great hydration habits
            </Text>
          </View>
          <Pressable style={styles.editButton}>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </Pressable>
        </Animated.View>

        {/* Settings Sections */}
        {settingSections.map((section, sectionIndex) => (
          <Animated.View
            key={section.title}
            entering={FadeInDown.delay(200 + sectionIndex * 100)}
            style={[styles.section, { backgroundColor: colors.surface }]}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{section.title}</Text>

            {section.items.map((item, itemIndex) => (
              <Pressable
                key={item.title}
                style={[
                  styles.settingItem,
                  itemIndex === section.items.length - 1 && styles.lastItem,
                  item.disabled && styles.disabledItem,
                ]}
                onPress={item.onPress}
                disabled={item.disabled}
              >
                <View style={styles.settingLeft}>
                  <View
                    style={[
                      styles.settingIcon,
                      { backgroundColor: colors.primary + "20" },
                      item.disabled && { opacity: 0.5 },
                    ]}
                  >
                    <Ionicons
                      name={item.icon as any}
                      size={20}
                      color={item.disabled ? colors.textSecondary : colors.primary}
                    />
                  </View>
                  <View style={styles.settingContent}>
                    <Text style={[styles.settingTitle, { color: item.disabled ? colors.textSecondary : colors.text }]}>
                      {item.title}
                    </Text>
                    <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>{item.subtitle}</Text>
                  </View>
                </View>

                <View style={styles.settingRight}>
                  {item.type === "switch" ? (
                    <Switch
                      value={item.value as boolean}
                      onValueChange={item.onToggle}
                      trackColor={{ false: colors.border, true: colors.primary + "40" }}
                      thumbColor={item.value ? colors.primary : colors.textSecondary}
                      disabled={item.disabled}
                    />
                  ) : (
                    <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
                  )}
                </View>
              </Pressable>
            ))}
          </Animated.View>
        ))}

        {/* App Info */}
        <Animated.View entering={FadeInDown.delay(800)} style={[styles.appInfo, { backgroundColor: colors.surface }]}>
          <Text style={[styles.appName, { color: colors.text }]}>HydroTrack Mobile</Text>
          <Text style={[styles.appVersion, { color: colors.textSecondary }]}>Version 1.0.0</Text>
          <Text style={[styles.appCopyright, { color: colors.textSecondary }]}>
            © 2024 HydroTrack. All rights reserved.
          </Text>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  header: {
    marginTop: 20,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontFamily: "Inter-Bold",
  },
  profileCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontFamily: "Inter-SemiBold",
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    fontFamily: "Inter-Regular",
  },
  editButton: {
    padding: 8,
  },
  section: {
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "Inter-SemiBold",
    padding: 20,
    paddingBottom: 12,
  },
  settingItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  lastItem: {
    borderBottomWidth: 0,
  },
  disabledItem: {
    opacity: 0.6,
  },
  settingLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  settingIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 16,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontFamily: "Inter-Medium",
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 13,
    fontFamily: "Inter-Regular",
  },
  settingRight: {
    marginLeft: 16,
  },
  appInfo: {
    padding: 20,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  appName: {
    fontSize: 16,
    fontFamily: "Inter-SemiBold",
    marginBottom: 4,
  },
  appVersion: {
    fontSize: 14,
    fontFamily: "Inter-Regular",
    marginBottom: 8,
  },
  appCopyright: {
    fontSize: 12,
    fontFamily: "Inter-Regular",
    textAlign: "center",
  },
})
