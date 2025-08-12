"use client"

import { completeOnboardingRequest } from "@/lib/user"
import { useTheme } from "@/providers/ThemeProvider"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { useState } from "react"
import { Alert, DeviceEventEmitter, Dimensions, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native"
import Animated, { FadeIn, FadeInDown, SlideInRight, SlideOutLeft } from "react-native-reanimated"
import { SafeAreaView } from "react-native-safe-area-context"

const { width } = Dimensions.get("window")

const steps = [
  {
    id: "personal",
    title: "Personal Information",
    description: "Tell us about yourself so we can personalize your experience",
    icon: "person",
  },
  {
    id: "physical",
    title: "Physical Details",
    description: "We use this to calculate your optimal hydration needs",
    icon: "fitness",
  },
  {
    id: "activity",
    title: "Activity Level",
    description: "Your activity affects how much water you need",
    icon: "barbell",
  },
  {
    id: "goals",
    title: "Set Your Goals",
    description: "Choose your daily hydration target",
    icon: "flag",
  },
]

export default function OnboardingScreen() {
  const { colors } = useTheme()
  const [currentStep, setCurrentStep] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "",
    weight: "",
    height: "",
    activityLevel: "",
    goalType: "recommended",
    customGoal: "2500",
  })

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      completeOnboarding()
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const completeOnboarding = async () => {
    try {
      setIsLoading(true);
  
      const body = {
        name: formData.name?.trim() || undefined,
        age: formData.age ? parseInt(formData.age, 10) : undefined,
        gender: (formData.gender as any) || undefined,
        weightKg: formData.weight ? parseFloat(formData.weight) : undefined,
        heightCm: formData.height ? parseFloat(formData.height) : undefined,
        activityLevel: (formData.activityLevel as any) || undefined,
        goalType: formData.goalType as "recommended" | "who" | "custom",
        customGoalMl: formData.goalType === "custom" ? parseInt(formData.customGoal, 10) : undefined,
      };
  
      await completeOnboardingRequest(body);
  
      DeviceEventEmitter.emit("auth:changed");
  
      router.replace("/(tabs)");
    } catch (err: any) {
      console.log("ONBOARD ERROR", err?.response?.status, err?.response?.data);
      const msg =
        err?.response?.status === 400 ? "Please check your inputs" :
        err?.response?.status === 401 ? "Session expired. Please sign in again." :
        "Something went wrong. Please try again.";
      Alert.alert("Onboarding failed", msg);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateRecommendedIntake = () => {
    const weight = Number.parseFloat(formData.weight) || 70
    const activityMultiplier =
      {
        sedentary: 30,
        light: 35,
        moderate: 40,
        active: 45,
        "very-active": 50,
      }[formData.activityLevel] || 40

    return Math.round(weight * activityMultiplier)
  }

  const recommendedIntake = calculateRecommendedIntake()

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return (
          <Animated.View entering={SlideInRight} exiting={SlideOutLeft} style={styles.stepContent}>
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Full Name</Text>
              <View style={[styles.inputContainer, { backgroundColor: colors.surface }]}>
                <Ionicons name="person" size={20} color={colors.textSecondary} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  value={formData.name}
                  onChangeText={(value) => updateFormData("name", value)}
                  placeholder="John Doe"
                  placeholderTextColor={colors.textSecondary}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Age</Text>
              <View style={[styles.inputContainer, { backgroundColor: colors.surface }]}>
                <Ionicons name="calendar" size={20} color={colors.textSecondary} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  value={formData.age}
                  onChangeText={(value) => updateFormData("age", value)}
                  placeholder="30"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Gender</Text>
              <View style={styles.genderOptions}>
                {["Male", "Female", "Other"].map((gender) => (
                  <Pressable
                    key={gender}
                    style={[
                      styles.genderOption,
                      {
                        backgroundColor: formData.gender === gender.toLowerCase() ? colors.primary : colors.surface,
                      },
                    ]}
                    onPress={() => updateFormData("gender", gender.toLowerCase())}
                  >
                    <Text
                      style={[
                        styles.genderOptionText,
                        {
                          color: formData.gender === gender.toLowerCase() ? "white" : colors.text,
                        },
                      ]}
                    >
                      {gender}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </Animated.View>
        )

      case 1:
        return (
          <Animated.View entering={SlideInRight} exiting={SlideOutLeft} style={styles.stepContent}>
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Weight (kg)</Text>
              <View style={[styles.inputContainer, { backgroundColor: colors.surface }]}>
                <Ionicons name="fitness" size={20} color={colors.textSecondary} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  value={formData.weight}
                  onChangeText={(value) => updateFormData("weight", value)}
                  placeholder="70"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: colors.text }]}>Height (cm)</Text>
              <View style={[styles.inputContainer, { backgroundColor: colors.surface }]}>
                <Ionicons name="resize" size={20} color={colors.textSecondary} />
                <TextInput
                  style={[styles.input, { color: colors.text }]}
                  value={formData.height}
                  onChangeText={(value) => updateFormData("height", value)}
                  placeholder="175"
                  placeholderTextColor={colors.textSecondary}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </Animated.View>
        )

      case 2:
        return (
          <Animated.View entering={SlideInRight} exiting={SlideOutLeft} style={styles.stepContent}>
            <View style={styles.activityOptions}>
              {[
                { key: "sedentary", label: "Sedentary", desc: "Little to no exercise" },
                { key: "light", label: "Light", desc: "Exercise 1-3 days/week" },
                { key: "moderate", label: "Moderate", desc: "Exercise 3-5 days/week" },
                { key: "active", label: "Active", desc: "Exercise 6-7 days/week" },
                { key: "very-active", label: "Very Active", desc: "Exercise multiple times/day" },
              ].map((activity) => (
                <Pressable
                  key={activity.key}
                  style={[
                    styles.activityOption,
                    {
                      backgroundColor: formData.activityLevel === activity.key ? colors.primary + "20" : colors.surface,
                      borderColor: formData.activityLevel === activity.key ? colors.primary : "transparent",
                    },
                  ]}
                  onPress={() => updateFormData("activityLevel", activity.key)}
                >
                  <View style={styles.activityOptionContent}>
                    <Text style={[styles.activityLabel, { color: colors.text }]}>{activity.label}</Text>
                    <Text style={[styles.activityDesc, { color: colors.textSecondary }]}>{activity.desc}</Text>
                  </View>
                  {formData.activityLevel === activity.key && (
                    <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                  )}
                </Pressable>
              ))}
            </View>

            <View style={[styles.infoCard, { backgroundColor: colors.primary + "10" }]}>
              <Ionicons name="information-circle" size={20} color={colors.primary} />
              <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                Your activity level affects how much water you need. More active individuals require more hydration.
              </Text>
            </View>
          </Animated.View>
        )

      case 3:
        return (
          <Animated.View entering={SlideInRight} exiting={SlideOutLeft} style={styles.stepContent}>
            <View style={styles.goalOptions}>
              <Pressable
                style={[
                  styles.goalOption,
                  {
                    backgroundColor: formData.goalType === "recommended" ? colors.primary + "20" : colors.surface,
                    borderColor: formData.goalType === "recommended" ? colors.primary : "transparent",
                  },
                ]}
                onPress={() => updateFormData("goalType", "recommended")}
              >
                <View style={styles.goalOptionContent}>
                  <Text style={[styles.goalLabel, { color: colors.text }]}>Recommended</Text>
                  <Text style={[styles.goalDesc, { color: colors.textSecondary }]}>
                    {recommendedIntake}ml based on your weight and activity level
                  </Text>
                </View>
                {formData.goalType === "recommended" && (
                  <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                )}
              </Pressable>

              <Pressable
                style={[
                  styles.goalOption,
                  {
                    backgroundColor: formData.goalType === "who" ? colors.primary + "20" : colors.surface,
                    borderColor: formData.goalType === "who" ? colors.primary : "transparent",
                  },
                ]}
                onPress={() => updateFormData("goalType", "who")}
              >
                <View style={styles.goalOptionContent}>
                  <Text style={[styles.goalLabel, { color: colors.text }]}>WHO Standard</Text>
                  <Text style={[styles.goalDesc, { color: colors.textSecondary }]}>
                    {formData.gender === "female" ? "2700ml" : "3700ml"} (World Health Organization)
                  </Text>
                </View>
                {formData.goalType === "who" && <Ionicons name="checkmark-circle" size={24} color={colors.primary} />}
              </Pressable>

              <Pressable
                style={[
                  styles.goalOption,
                  {
                    backgroundColor: formData.goalType === "custom" ? colors.primary + "20" : colors.surface,
                    borderColor: formData.goalType === "custom" ? colors.primary : "transparent",
                  },
                ]}
                onPress={() => updateFormData("goalType", "custom")}
              >
                <View style={styles.goalOptionContent}>
                  <Text style={[styles.goalLabel, { color: colors.text }]}>Custom Goal</Text>
                  <View style={[styles.customInputContainer, { backgroundColor: colors.background }]}>
                    <TextInput
                      style={[styles.customInput, { color: colors.text }]}
                      value={formData.customGoal}
                      onChangeText={(value) => updateFormData("customGoal", value)}
                      placeholder="2500"
                      placeholderTextColor={colors.textSecondary}
                      keyboardType="numeric"
                      editable={formData.goalType === "custom"}
                    />
                    <Text style={[styles.customInputSuffix, { color: colors.textSecondary }]}>ml</Text>
                  </View>
                </View>
                {formData.goalType === "custom" && (
                  <Ionicons name="checkmark-circle" size={24} color={colors.primary} />
                )}
              </Pressable>
            </View>

            <View style={[styles.infoCard, { backgroundColor: colors.primary + "10" }]}>
              <Ionicons name="water" size={20} color={colors.primary} />
              <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                Proper hydration improves energy levels, brain function, and physical performance.
              </Text>
            </View>
          </Animated.View>
        )

      default:
        return null
    }
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Animated Background Elements */}
      <View style={styles.backgroundElements}>
        {[...Array(6)].map((_, i) => (
          <Animated.View
            key={i}
            entering={FadeIn.delay(i * 200)}
            style={[
              styles.floatingElement,
              {
                backgroundColor: colors.primary + "20",
                left: `${20 + i * 15}%`,
                top: `${10 + (i % 3) * 20}%`,
              },
            ]}
          />
        ))}
      </View>

      <View style={styles.content}>
        {/* Progress Steps */}
        <Animated.View entering={FadeInDown.delay(100)} style={styles.progressContainer}>
          <View style={styles.progressSteps}>
            {steps.map((step, index) => (
              <View key={step.id} style={styles.progressStep}>
                <View
                  style={[
                    styles.progressStepCircle,
                    {
                      backgroundColor: index <= currentStep ? colors.primary : colors.surface,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.progressStepNumber,
                      {
                        color: index <= currentStep ? "white" : colors.textSecondary,
                      },
                    ]}
                  >
                    {index + 1}
                  </Text>
                </View>
                {index < steps.length - 1 && (
                  <View
                    style={[
                      styles.progressStepLine,
                      {
                        backgroundColor: index < currentStep ? colors.primary : colors.border,
                      },
                    ]}
                  />
                )}
              </View>
            ))}
          </View>
          <View
            style={[
              styles.progressBar,
              {
                width: `${((currentStep + 1) / steps.length) * 100}%`,
                backgroundColor: colors.primary,
              },
            ]}
          />
        </Animated.View>

        {/* Step Header */}
        <Animated.View entering={FadeInDown.delay(200)} style={styles.stepHeader}>
          <View style={[styles.stepIcon, { backgroundColor: colors.primary + "20" }]}>
            <Ionicons name={steps[currentStep].icon as any} size={24} color={colors.primary} />
          </View>
          <Text style={[styles.stepTitle, { color: colors.text }]}>{steps[currentStep].title}</Text>
          <Text style={[styles.stepDescription, { color: colors.textSecondary }]}>
            {steps[currentStep].description}
          </Text>
        </Animated.View>

        {/* Step Content */}
        <ScrollView style={styles.stepContentContainer} showsVerticalScrollIndicator={false}>
          {renderStepContent()}
        </ScrollView>

        {/* Navigation Buttons */}
        <Animated.View entering={FadeInDown.delay(300)} style={styles.navigationButtons}>
          <Pressable
            style={[
              styles.navButton,
              styles.backButton,
              {
                backgroundColor: colors.surface,
                opacity: currentStep === 0 ? 0.5 : 1,
              },
            ]}
            onPress={prevStep}
            disabled={currentStep === 0}
          >
            <Ionicons name="chevron-back" size={20} color={colors.text} />
            <Text style={[styles.navButtonText, { color: colors.text }]}>Back</Text>
          </Pressable>

          <Pressable
            style={[styles.navButton, styles.nextButton, { backgroundColor: colors.primary }]}
            onPress={nextStep}
            disabled={isLoading}
          >
            <Text style={styles.nextButtonText}>
              {currentStep === steps.length - 1 ? (isLoading ? "Finalizing..." : "Complete Setup") : "Next"}
            </Text>
            <Ionicons name="chevron-forward" size={20} color="white" />
          </Pressable>
        </Animated.View>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundElements: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  floatingElement: {
    position: "absolute",
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  progressContainer: {
    marginBottom: 40,
  },
  progressSteps: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  progressStep: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  progressStepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  progressStepNumber: {
    fontSize: 14,
    fontWeight: "600",
  },
  progressStepLine: {
    flex: 1,
    height: 2,
    marginHorizontal: 8,
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
  },
  stepHeader: {
    alignItems: "center",
    marginBottom: 40,
  },
  stepIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 8,
    textAlign: "center",
  },
  stepDescription: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 22,
  },
  stepContentContainer: {
    flex: 1,
  },
  stepContent: {
    paddingBottom: 40,
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  genderOptions: {
    flexDirection: "row",
    gap: 12,
  },
  genderOption: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
  },
  genderOptionText: {
    fontSize: 16,
    fontWeight: "600",
  },
  activityOptions: {
    gap: 16,
    marginBottom: 24,
  },
  activityOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  activityOptionContent: {
    flex: 1,
  },
  activityLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  activityDesc: {
    fontSize: 14,
  },
  goalOptions: {
    gap: 16,
    marginBottom: 24,
  },
  goalOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  goalOptionContent: {
    flex: 1,
  },
  goalLabel: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  goalDesc: {
    fontSize: 14,
  },
  customInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 8,
  },
  customInput: {
    flex: 1,
    fontSize: 16,
  },
  customInputSuffix: {
    fontSize: 16,
    fontWeight: "500",
  },
  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
  navigationButtons: {
    flexDirection: "row",
    gap: 16,
    paddingTop: 20,
  },
  navButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 12,
    gap: 8,
  },
  backButton: {
    flex: 1,
  },
  nextButton: {
    flex: 2,
    justifyContent: "center",
  },
  navButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
  },
})
