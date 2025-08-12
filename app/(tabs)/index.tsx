"use client";

import { HealthPredictionChart } from "@/components/HealthPredictionChart";
import { IntakeButton } from "@/components/IntakeButton";
import { ProgressRing } from "@/components/ProgressRing";
import { WaterDropAnimation } from "@/components/WaterDropAnimation";
import { WaterIntakeModal } from "@/components/WaterIntakeModal";
import { useTheme } from "@/providers/ThemeProvider";

import { addIntake, fetchToday, fetchWeekly } from "@/lib/stats";
import { Ionicons } from "@expo/vector-icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import {
  Alert,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TodayScreen() {
  const { colors, isDark } = useTheme();
  const qc = useQueryClient();

  // ---- LIVE QUERIES
  const {
    data: today,
    isLoading: todayLoading,
    isRefetching: todayRefetching,
    refetch: refetchToday,
  } = useQuery({ queryKey: ["today"], queryFn: fetchToday });

  const {
    data: weekly,
    isLoading: weeklyLoading,
    isRefetching: weeklyRefetching,
    refetch: refetchWeekly,
  } = useQuery({ queryKey: ["weekly"], queryFn: fetchWeekly });

  // Refresh when screen gains focus
  useFocusEffect(
    useCallback(() => {
      refetchToday();
      refetchWeekly();
    }, [refetchToday, refetchWeekly])
  );

  // Pull-to-refresh
  const refreshing = todayRefetching || weeklyRefetching;
  const onRefresh = useCallback(() => {
    refetchToday();
    refetchWeekly();
  }, [refetchToday, refetchWeekly]);

  // ---- UI STATE
  const [showIntakeModal, setShowIntakeModal] = useState(false);

  // ---- ANIMATIONS
  const celebrationScale = useSharedValue(1);
  const dropletOpacity = useSharedValue(0);
  const celebrationStyle = useAnimatedStyle(() => ({
    transform: [{ scale: celebrationScale.value }],
  }));
  const dropletStyle = useAnimatedStyle(() => ({
    opacity: dropletOpacity.value,
  }));

  // ---- DERIVED VALUES (ALL DYNAMIC)
  const goal = today?.goal ?? 2500;               // from backend (onboarding goalMl)
  const total = today?.total ?? 0;
  const remaining = today?.remaining ?? goal;
  const progress = goal > 0 ? (total / goal) * 100 : 0;

  // weekly-based metrics
  const totalWeeklyIntake = useMemo(
    () => (weekly ?? []).reduce((s, d) => s + d.intake, 0),
    [weekly]
  );
  const averageDailyIntake = useMemo(
    () =>
      Math.round(
        (totalWeeklyIntake || 0) / Math.max(1, (weekly ?? []).length)
      ),
    [totalWeeklyIntake, weekly]
  );
  const goalsAchieved = useMemo(
    () => (weekly ?? []).filter((d) => d.intake >= d.goal).length,
    [weekly]
  );
  const goalAchievementRate = useMemo(
    () =>
      Math.round(
        ((goalsAchieved || 0) / Math.max(1, (weekly ?? []).length)) * 100
      ),
    [goalsAchieved, weekly]
  );
  const streak = useMemo(() => {
    const days = [...(weekly ?? [])].reverse();
    let c = 0;
    for (const d of days) {
      if (d.intake >= d.goal) c++;
      else break;
    }
    return c;
  }, [weekly]);

  // Quick add
  const quickAmounts = [250, 500, 750, 1000];

  // ---- MUTATION (optimistic add)
  const addWaterMutation = useMutation({
    mutationFn: (amount: number) => addIntake(amount, "quick"),
    onMutate: async (amount) => {
      dropletOpacity.value = withSequence(
        withTiming(1, { duration: 250 }),
        withTiming(0, { duration: 900 })
      );

      await qc.cancelQueries({ queryKey: ["today"] });
      const prev = qc.getQueryData<typeof today>(["today"]);

      if (prev) {
        const newTotal = prev.total + amount;
        const updated = {
          ...prev,
          total: newTotal,
          remaining: Math.max(0, prev.goal - newTotal),
          percentage: Math.round((newTotal / prev.goal) * 100),
        };
        qc.setQueryData(["today"], updated);

        if (prev.total < prev.goal && newTotal >= prev.goal) {
          celebrationScale.value = withSequence(withSpring(1.2), withSpring(1));
          Alert.alert("🎉 Goal Achieved!", "You reached your daily goal!", [
            { text: "Nice!" },
          ]);
        }
      }
      return { prev };
    },
    onError: (_err, _amt, ctx) => {
      if (ctx?.prev) qc.setQueryData(["today"], ctx.prev);
      Alert.alert("Could not add water", "Please try again.");
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["today"] });
      qc.invalidateQueries({ queryKey: ["weekly"] });
    },
  });

  const addWater = (amount: number) => addWaterMutation.mutate(amount);
  const loading = todayLoading || weeklyLoading;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.text }]}>Stay Hydrated</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              {loading ? "Loading..." : "Track your daily water intake"}
            </Text>
          </View>
          <Pressable style={[styles.streakBadge, { backgroundColor: colors.primary + "20" }]}>
            <Ionicons name="flame" size={16} color={colors.primary} />
            <Text style={[styles.streakText, { color: colors.primary }]}>{streak} days</Text>
          </Pressable>
        </View>

        {/* Main Progress Card (DYNAMIC GOAL & TOTALS) */}
        <Animated.View style={celebrationStyle}>
          <LinearGradient
            colors={isDark ? ["#1e40af", "#0ea5e9"] : ["#3b82f6", "#06b6d4"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.progressCard}
          >
            <WaterDropAnimation style={dropletStyle} />

            <View style={styles.progressContent}>
              <Animated.View style={styles.waterIcon}>
                <Ionicons name="water" size={32} color="white" />
              </Animated.View>

              <Text style={styles.intakeAmount}>{total}ml</Text>
              <Text style={styles.goalText}>of {goal}ml daily goal</Text>

              <View style={styles.progressRingContainer}>
                <ProgressRing progress={progress} size={180} strokeWidth={12} />
              </View>

              <Text style={styles.remainingText}>
                {remaining > 0 ? `${remaining}ml remaining` : "Goal achieved! 🎉"}
              </Text>

              <Pressable
                style={styles.addWaterButton}
                onPress={() => setShowIntakeModal(true)}
                disabled={addWaterMutation.isPending}
              >
                <Ionicons name="add" size={20} color="white" />
                <Text style={styles.addWaterButtonText}>
                  {addWaterMutation.isPending ? "Adding..." : "Add Water"}
                </Text>
              </Pressable>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* Quick Add Buttons (DYNAMIC ACTIONS) */}
        <View style={styles.quickAddSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Add</Text>
          <View style={styles.quickAddGrid}>
            {quickAmounts.map((amount, index) => (
              <IntakeButton
                key={amount}
                amount={amount}
                onPress={() => addWater(amount)}
                delay={index * 100}
              />
            ))}
          </View>
        </View>

        {/* Quick Stats (DYNAMIC) */}
        <View style={[styles.quickStatsCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Stats</Text>

          <View style={styles.quickStatsGrid}>
            <View style={styles.quickStatItem}>
              <View style={[styles.quickStatIcon, { backgroundColor: colors.primary + "20" }]}>
                <Ionicons name="trending-up" size={20} color={colors.primary} />
              </View>
              <Text style={[styles.quickStatValue, { color: colors.text }]}>
                {(totalWeeklyIntake / 1000).toFixed(1)}L
              </Text>
              <Text style={[styles.quickStatLabel, { color: colors.textSecondary }]}>This Week</Text>
            </View>

            <View style={styles.quickStatItem}>
              <View style={[styles.quickStatIcon, { backgroundColor: "#10b981" + "20" }]}>
                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
              </View>
              <Text style={[styles.quickStatValue, { color: colors.text }]}>{goalsAchieved}/7</Text>
              <Text style={[styles.quickStatLabel, { color: colors.textSecondary }]}>Goals Hit</Text>
            </View>

            <View style={styles.quickStatItem}>
              <View style={[styles.quickStatIcon, { backgroundColor: "#8b5cf6" + "20" }]}>
                <Ionicons name="water" size={20} color="#8b5cf6" />
              </View>
              <Text style={[styles.quickStatValue, { color: colors.text }]}>
                {(averageDailyIntake / 1000).toFixed(1)}L
              </Text>
              <Text style={[styles.quickStatLabel, { color: colors.textSecondary }]}>Avg Daily</Text>
            </View>
          </View>
        </View>

        {/* Health Prediction Chart (DYNAMIC) */}
        {weekly && weekly.length > 0 && (
          <HealthPredictionChart
            weeklyData={weekly.map((d) => ({
              day: new Date(d.date).toLocaleDateString(undefined, { weekday: "short" }),
              intake: d.intake,
              goal: d.goal,
              percentage: d.percentage,
            }))}
            averageIntake={averageDailyIntake}
            goalAchievementRate={goalAchievementRate}
          />
        )}

        {/* Today's Stats (DYNAMIC) */}
        <View style={[styles.statsCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Today's Progress</Text>

          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: colors.primary + "20" }]}>
                <Ionicons name="water" size={20} color={colors.primary} />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>{total}ml</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Consumed</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: "#10b981" + "20" }]}>
                <Ionicons name="checkmark-circle" size={20} color="#10b981" />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>{Math.round(progress)}%</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Complete</Text>
            </View>

            <View style={styles.statItem}>
              <View style={[styles.statIcon, { backgroundColor: "#f59e0b" + "20" }]}>
                <Ionicons name="time" size={20} color="#f59e0b" />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {remaining > 0 ? `${remaining}ml` : "0ml"}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Remaining</Text>
            </View>
          </View>
        </View>

        {/* Health Benefits (unchanged UI) */}
        <View style={[styles.benefitsCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Hydration Benefits</Text>
          <View style={styles.benefitsList}>
            {[
              { icon: "heart", text: "Better Heart Health", color: "#ef4444" },
              { icon: "brain", text: "Enhanced Focus", color: "#8b5cf6" },
              { icon: "flash", text: "More Energy", color: "#f59e0b" },
              { icon: "sparkles", text: "Glowing Skin", color: "#ec4899" },
            ].map((benefit, index) => (
              <Animated.View
                key={benefit.text}
                style={styles.benefitItem}
                entering={FadeInDown.delay(800 + index * 100)}
              >
                <View style={[styles.benefitIcon, { backgroundColor: benefit.color + "20" }]}>
                  <Ionicons name={benefit.icon as any} size={16} color={benefit.color} />
                </View>
                <Text style={[styles.benefitText, { color: colors.textSecondary }]}>{benefit.text}</Text>
              </Animated.View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Modal add (manual amount) */}
      <WaterIntakeModal
        visible={showIntakeModal}
        onClose={() => setShowIntakeModal(false)}
        onAddWater={(amt) => {
          setShowIntakeModal(false);
          addWater(amt);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 100 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 20, marginBottom: 30 },
  greeting: { fontSize: 28, fontWeight: "bold", marginBottom: 4 },
  subtitle: { fontSize: 16, fontWeight: "400" },
  streakBadge: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, gap: 6 },
  streakText: { fontSize: 14, fontWeight: "600" },
  progressCard: { borderRadius: 24, padding: 24, marginBottom: 30, shadowColor: "#000", shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 16, elevation: 8 },
  progressContent: { alignItems: "center" },
  waterIcon: { marginBottom: 16 },
  intakeAmount: { fontSize: 36, fontWeight: "bold", color: "white", marginBottom: 4 },
  goalText: { fontSize: 16, fontWeight: "400", color: "rgba(255,255,255,0.8)", marginBottom: 24 },
  progressRingContainer: { marginBottom: 20 },
  remainingText: { fontSize: 14, fontWeight: "500", color: "rgba(255,255,255,0.9)", marginBottom: 20 },
  addWaterButton: { flexDirection: "row", alignItems: "center", backgroundColor: "rgba(255,255,255,0.2)", paddingHorizontal: 24, paddingVertical: 12, borderRadius: 20, gap: 8 },
  addWaterButtonText: { color: "white", fontSize: 16, fontWeight: "600" },
  quickAddSection: { marginBottom: 30 },
  sectionTitle: { fontSize: 20, fontWeight: "600", marginBottom: 16 },
  quickAddGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  quickStatsCard: { borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  quickStatsGrid: { flexDirection: "row", justifyContent: "space-between" },
  quickStatItem: { alignItems: "center", flex: 1 },
  quickStatIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  quickStatValue: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  quickStatLabel: { fontSize: 12, fontWeight: "400", textAlign: "center" },
  statsCard: { borderRadius: 16, padding: 20, marginBottom: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  statsGrid: { flexDirection: "row", justifyContent: "space-between" },
  statItem: { alignItems: "center", flex: 1 },
  statIcon: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", marginBottom: 8 },
  statValue: { fontSize: 18, fontWeight: "bold", marginBottom: 4 },
  statLabel: { fontSize: 12, fontWeight: "400" },
  benefitsCard: { borderRadius: 16, padding: 20, shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 8, elevation: 4 },
  benefitsList: { gap: 12 },
  benefitItem: { flexDirection: "row", alignItems: "center", gap: 12 },
  benefitIcon: { width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  benefitText: { fontSize: 14, fontWeight: "400" },
});
