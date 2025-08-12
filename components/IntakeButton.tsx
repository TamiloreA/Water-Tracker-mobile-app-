"use client"
import { useTheme } from "@/providers/ThemeProvider"
import { Ionicons } from "@expo/vector-icons"
import { Pressable, StyleSheet, Text } from "react-native"
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated"

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

interface IntakeButtonProps {
  amount: number
  onPress: () => void
  delay?: number
}

export function IntakeButton({ amount, onPress, delay = 0 }: IntakeButtonProps) {
  const { colors } = useTheme()
  const scale = useSharedValue(1)
  const rippleScale = useSharedValue(0)
  const rippleOpacity = useSharedValue(0)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  const rippleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: rippleScale.value }],
    opacity: rippleOpacity.value,
  }))

  const handlePressIn = () => {
    scale.value = withSpring(0.95)
  }

  const handlePressOut = () => {
    scale.value = withSpring(1)
  }

  const handlePress = () => {
    // Ripple effect
    rippleScale.value = 0
    rippleOpacity.value = 0.3
    rippleScale.value = withTiming(2, { duration: 400 })
    rippleOpacity.value = withTiming(0, { duration: 400 })

    onPress()
  }

  return (
    <AnimatedPressable
      entering={FadeInDown.delay(delay)}
      style={[styles.button, { backgroundColor: colors.surface }, animatedStyle]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
    >
      <Animated.View style={[styles.ripple, { backgroundColor: colors.primary }, rippleStyle]} />
      <Ionicons name="add" size={20} color={colors.primary} />
      <Text style={[styles.buttonText, { color: colors.text }]}>{amount}ml</Text>
    </AnimatedPressable>
  )
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: "hidden",
    minWidth: 120,
  },
  ripple: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  buttonText: {
    fontSize: 16,
    fontFamily: "Inter-SemiBold",
  },
})
