"use client"

import { useTheme } from "@/providers/ThemeProvider"
import { Ionicons } from "@expo/vector-icons"
import { Dimensions, StyleSheet, Text, View } from "react-native"
import Animated, { FadeInDown } from "react-native-reanimated"
import Svg, { Circle, Path, Text as SvgText } from "react-native-svg"

const { width } = Dimensions.get("window")

interface HealthPredictionChartProps {
  weeklyData: Array<{
    day: string
    intake: number
    goal: number
    percentage: number
  }>
  averageIntake: number
  goalAchievementRate: number
}

export function HealthPredictionChart({ weeklyData, averageIntake, goalAchievementRate }: HealthPredictionChartProps) {
  const { colors } = useTheme()

  // Calculate health predictions based on WHO standards
  const getHealthPrediction = () => {
    const recommendedDaily = 2500 // WHO recommendation for average adult
    const dehydrationThreshold = 0.7 // 70% of recommended
    const optimalThreshold = 0.9 // 90% of recommended

    const averagePercentage = averageIntake / recommendedDaily

    if (averagePercentage < dehydrationThreshold) {
      return {
        status: "high-risk",
        title: "High Dehydration Risk",
        description: "Your current intake is significantly below WHO recommendations",
        risks: [
          "Decreased cognitive function",
          "Fatigue and low energy",
          "Kidney stone formation risk",
          "Poor skin health",
        ],
        color: "#ef4444",
        icon: "warning",
      }
    } else if (averagePercentage < optimalThreshold) {
      return {
        status: "moderate-risk",
        title: "Moderate Dehydration Risk",
        description: "You're close to optimal hydration but could improve",
        risks: ["Occasional fatigue", "Reduced physical performance", "Mild concentration issues"],
        color: "#f59e0b",
        icon: "alert-circle",
      }
    } else {
      return {
        status: "optimal",
        title: "Optimal Hydration",
        description: "Excellent! You're meeting WHO hydration standards",
        benefits: [
          "Enhanced cognitive function",
          "Better physical performance",
          "Healthy kidney function",
          "Improved skin health",
        ],
        color: "#10b981",
        icon: "checkmark-circle",
      }
    }
  }

  const prediction = getHealthPrediction()

  // Create chart path for weekly trend
  const chartWidth = width - 80
  const chartHeight = 120
  const maxIntake = Math.max(...weeklyData.map((d) => d.intake))
  const minIntake = Math.min(...weeklyData.map((d) => d.intake))
  const range = maxIntake - minIntake || 1

  const createPath = () => {
    const points = weeklyData
      .map((day, index) => {
        const x = (index / (weeklyData.length - 1)) * chartWidth
        const y = chartHeight - ((day.intake - minIntake) / range) * chartHeight
        return `${index === 0 ? "M" : "L"} ${x} ${y}`
      })
      .join(" ")

    return points
  }

  return (
    <Animated.View entering={FadeInDown.delay(600)} style={[styles.container, { backgroundColor: colors.surface }]}>
      <Text style={[styles.title, { color: colors.text }]}>Health Prediction</Text>

      {/* Prediction Status */}
      <View style={[styles.statusCard, { backgroundColor: prediction.color + "10" }]}>
        <View style={styles.statusHeader}>
          <View style={[styles.statusIcon, { backgroundColor: prediction.color + "20" }]}>
            <Ionicons name={prediction.icon as any} size={24} color={prediction.color} />
          </View>
          <View style={styles.statusContent}>
            <Text style={[styles.statusTitle, { color: prediction.color }]}>{prediction.title}</Text>
            <Text style={[styles.statusDescription, { color: colors.textSecondary }]}>{prediction.description}</Text>
          </View>
        </View>

        {/* Health Impact List */}
        <View style={styles.impactList}>
          {(prediction.risks || prediction.benefits)?.map((item, index) => (
            <View key={index} style={styles.impactItem}>
              <Ionicons
                name={prediction.status === "optimal" ? "checkmark" : "close"}
                size={16}
                color={prediction.color}
              />
              <Text style={[styles.impactText, { color: colors.textSecondary }]}>{item}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Weekly Trend Chart */}
      <View style={styles.chartSection}>
        <Text style={[styles.chartTitle, { color: colors.text }]}>Weekly Trend</Text>

        <View style={styles.chartContainer}>
          <Svg width={chartWidth} height={chartHeight + 40}>
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, index) => (
              <Path
                key={index}
                d={`M 0 ${chartHeight * ratio} L ${chartWidth} ${chartHeight * ratio}`}
                stroke={colors.border}
                strokeWidth={1}
                strokeDasharray="4,4"
              />
            ))}

            {/* Trend line */}
            <Path
              d={createPath()}
              stroke={prediction.color}
              strokeWidth={3}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Data points */}
            {weeklyData.map((day, index) => {
              const x = (index / (weeklyData.length - 1)) * chartWidth
              const y = chartHeight - ((day.intake - minIntake) / range) * chartHeight

              return (
                <Circle
                  key={index}
                  cx={x}
                  cy={y}
                  r={4}
                  fill={day.intake >= day.goal ? "#10b981" : "#ef4444"}
                  stroke="white"
                  strokeWidth={2}
                />
              )
            })}

            {/* Day labels */}
            {weeklyData.map((day, index) => {
              const x = (index / (weeklyData.length - 1)) * chartWidth

              return (
                <SvgText
                  key={index}
                  x={x}
                  y={chartHeight + 20}
                  fontSize="12"
                  fill={colors.textSecondary}
                  textAnchor="middle"
                >
                  {day.day}
                </SvgText>
              )
            })}
          </Svg>
        </View>
      </View>

      {/* Prediction Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>{Math.round(goalAchievementRate)}%</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Goal Achievement</Text>
        </View>

        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: colors.text }]}>{(averageIntake / 1000).toFixed(1)}L</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Daily Average</Text>
        </View>

        <View style={styles.statItem}>
          <Text style={[styles.statValue, { color: prediction.color }]}>
            {prediction.status === "optimal" ? "Low" : prediction.status === "moderate-risk" ? "Medium" : "High"}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Health Risk</Text>
        </View>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  statusCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  statusIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  statusContent: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 2,
  },
  statusDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  impactList: {
    gap: 8,
  },
  impactItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  impactText: {
    fontSize: 13,
    flex: 1,
  },
  chartSection: {
    marginBottom: 20,
  },
  chartTitle: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 12,
  },
  chartContainer: {
    alignItems: "center",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  statValue: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    textAlign: "center",
  },
})
