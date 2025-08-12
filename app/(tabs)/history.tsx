"use client"

import { useTheme } from "@/providers/ThemeProvider"
import { Ionicons } from "@expo/vector-icons"
import { useState } from "react"
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from "react-native"
import Animated, { FadeInDown } from "react-native-reanimated"
import { SafeAreaView } from "react-native-safe-area-context"

const { width } = Dimensions.get("window")

const weeklyData = [
  { day: "Mon", intake: 2800, goal: 2500, percentage: 112 },
  { day: "Tue", intake: 2200, goal: 2500, percentage: 88 },
  { day: "Wed", intake: 2600, goal: 2500, percentage: 104 },
  { day: "Thu", intake: 2900, goal: 2500, percentage: 116 },
  { day: "Fri", intake: 2400, goal: 2500, percentage: 96 },
  { day: "Sat", intake: 3100, goal: 2500, percentage: 124 },
  { day: "Sun", intake: 2700, goal: 2500, percentage: 108 },
]

export default function HistoryScreen() {
  const { colors } = useTheme()
  const [selectedPeriod, setSelectedPeriod] = useState<"week" | "month" | "year">("week")

  const totalWeeklyIntake = weeklyData.reduce((sum, day) => sum + day.intake, 0)
  const averageDailyIntake = Math.round(totalWeeklyIntake / 7)
  const goalsAchieved = weeklyData.filter((day) => day.intake >= day.goal).length

  const maxIntake = Math.max(...weeklyData.map((d) => d.intake))

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Hydration History</Text>
          <Pressable style={[styles.calendarButton, { backgroundColor: colors.surface }]}>
            <Ionicons name="calendar" size={20} color={colors.primary} />
          </Pressable>
        </View>

        {/* Period Selector */}
        <View style={[styles.periodSelector, { backgroundColor: colors.surface }]}>
          {(["week", "month", "year"] as const).map((period) => (
            <Pressable
              key={period}
              style={[styles.periodButton, selectedPeriod === period && { backgroundColor: colors.primary }]}
              onPress={() => setSelectedPeriod(period)}
            >
              <Text
                style={[styles.periodButtonText, { color: selectedPeriod === period ? "white" : colors.textSecondary }]}
              >
                {period.charAt(0).toUpperCase() + period.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* Stats Overview */}
        <View style={styles.statsOverview}>
          <Animated.View
            entering={FadeInDown.delay(100)}
            style={[styles.statCard, { backgroundColor: colors.surface }]}
          >
            <View style={[styles.statIconContainer, { backgroundColor: colors.primary + "20" }]}>
              <Ionicons name="trending-up" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{averageDailyIntake}ml</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Weekly Average</Text>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(200)}
            style={[styles.statCard, { backgroundColor: colors.surface }]}
          >
            <View style={[styles.statIconContainer, { backgroundColor: "#10b981" + "20" }]}>
              <Ionicons name="checkmark-circle" size={24} color="#10b981" />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>{goalsAchieved}/7</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Goals Achieved</Text>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(300)}
            style={[styles.statCard, { backgroundColor: colors.surface }]}
          >
            <View style={[styles.statIconContainer, { backgroundColor: "#f59e0b" + "20" }]}>
              <Ionicons name="flame" size={24} color="#f59e0b" />
            </View>
            <Text style={[styles.statValue, { color: colors.text }]}>7 days</Text>
            <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Current Streak</Text>
          </Animated.View>
        </View>

        {/* Weekly Chart */}
        <Animated.View entering={FadeInDown.delay(400)} style={[styles.chartCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Weekly Intake Chart</Text>

          <View style={styles.chart}>
            {weeklyData.map((day, index) => (
              <Animated.View key={day.day} entering={FadeInDown.delay(500 + index * 100)} style={styles.chartBar}>
                <View style={styles.barContainer}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: (day.intake / maxIntake) * 120,
                        backgroundColor: day.intake >= day.goal ? colors.primary : colors.textSecondary + "40",
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.goalLine,
                      {
                        bottom: (day.goal / maxIntake) * 120,
                        backgroundColor: colors.primary + "60",
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barValue, { color: colors.text }]}>{(day.intake / 1000).toFixed(1)}L</Text>
                <Text style={[styles.barLabel, { color: colors.textSecondary }]}>{day.day}</Text>
                <View
                  style={[
                    styles.percentageBadge,
                    {
                      backgroundColor: day.intake >= day.goal ? "#10b981" : "#ef4444",
                    },
                  ]}
                >
                  <Text style={styles.percentageText}>{day.percentage}%</Text>
                </View>
              </Animated.View>
            ))}
          </View>
        </Animated.View>

        {/* Insights */}
        <Animated.View
          entering={FadeInDown.delay(800)}
          style={[styles.insightsCard, { backgroundColor: colors.surface }]}
        >
          <Text style={[styles.cardTitle, { color: colors.text }]}>Hydration Insights</Text>

          <View style={styles.insightsList}>
            <View style={styles.insightItem}>
              <View style={[styles.insightIcon, { backgroundColor: "#10b981" + "20" }]}>
                <Ionicons name="trending-up" size={16} color="#10b981" />
              </View>
              <View style={styles.insightContent}>
                <Text style={[styles.insightTitle, { color: colors.text }]}>Great Progress!</Text>
                <Text style={[styles.insightText, { color: colors.textSecondary }]}>
                  You've achieved your daily goal 5 out of 7 days this week.
                </Text>
              </View>
            </View>

            <View style={styles.insightItem}>
              <View style={[styles.insightIcon, { backgroundColor: colors.primary + "20" }]}>
                <Ionicons name="bulb" size={16} color={colors.primary} />
              </View>
              <View style={styles.insightContent}>
                <Text style={[styles.insightTitle, { color: colors.text }]}>Consistency Tip</Text>
                <Text style={[styles.insightText, { color: colors.textSecondary }]}>
                  Try setting reminders for Tuesday and Friday when your intake is typically lower.
                </Text>
              </View>
            </View>

            <View style={styles.insightItem}>
              <View style={[styles.insightIcon, { backgroundColor: "#f59e0b" + "20" }]}>
                <Ionicons name="trophy" size={16} color="#f59e0b" />
              </View>
              <View style={styles.insightContent}>
                <Text style={[styles.insightTitle, { color: colors.text }]}>Weekend Warrior</Text>
                <Text style={[styles.insightText, { color: colors.textSecondary }]}>
                  Your weekend hydration is excellent! Keep it up during weekdays too.
                </Text>
              </View>
            </View>
          </View>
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontFamily: "Inter-Bold",
  },
  calendarButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  periodSelector: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  periodButtonText: {
    fontSize: 14,
    fontFamily: "Inter-SemiBold",
  },
  statsOverview: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  statValue: {
    fontSize: 20,
    fontFamily: "Inter-Bold",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: "Inter-Regular",
    textAlign: "center",
  },
  chartCard: {
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontFamily: "Inter-SemiBold",
    marginBottom: 20,
  },
  chart: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    height: 180,
  },
  chartBar: {
    alignItems: "center",
    flex: 1,
  },
  barContainer: {
    position: "relative",
    width: 24,
    height: 120,
    marginBottom: 8,
  },
  bar: {
    position: "absolute",
    bottom: 0,
    width: "100%",
    borderRadius: 12,
  },
  goalLine: {
    position: "absolute",
    width: "120%",
    height: 2,
    left: "-10%",
    borderRadius: 1,
  },
  barValue: {
    fontSize: 12,
    fontFamily: "Inter-SemiBold",
    marginBottom: 4,
  },
  barLabel: {
    fontSize: 12,
    fontFamily: "Inter-Regular",
    marginBottom: 4,
  },
  percentageBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  percentageText: {
    fontSize: 10,
    fontFamily: "Inter-SemiBold",
    color: "white",
  },
  insightsCard: {
    padding: 20,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  insightsList: {
    gap: 16,
  },
  insightItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  insightIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  insightContent: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 14,
    fontFamily: "Inter-SemiBold",
    marginBottom: 4,
  },
  insightText: {
    fontSize: 13,
    fontFamily: "Inter-Regular",
    lineHeight: 18,
  },
})
