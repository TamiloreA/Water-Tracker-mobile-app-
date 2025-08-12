"use client"

import { useTheme } from "@/providers/ThemeProvider"
import { Ionicons } from "@expo/vector-icons"
import { useState } from "react"
import { Alert, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native"
import Animated, { FadeIn, SlideInDown, useAnimatedStyle, useSharedValue } from "react-native-reanimated"

const AnimatedPressable = Animated.createAnimatedComponent(Pressable)

interface WaterIntakeModalProps {
  visible: boolean
  onClose: () => void
  onAddWater: (amount: number) => void
}

export function WaterIntakeModal({ visible, onClose, onAddWater }: WaterIntakeModalProps) {
  const { colors } = useTheme()
  const [customAmount, setCustomAmount] = useState("")
  const [showCustomInput, setShowCustomInput] = useState(false)

  const quickAmounts = [250, 500, 750, 1000]
  const drinkTypes = [
    { name: "Water", amount: 250, icon: "water", color: "#3b82f6" },
    { name: "Coffee", amount: 200, icon: "cafe", color: "#8b4513" },
    { name: "Tea", amount: 200, icon: "leaf", color: "#22c55e" },
    { name: "Juice", amount: 300, icon: "wine", color: "#f59e0b" },
  ]

  const handleQuickAdd = (amount: number) => {
    onAddWater(amount)
    onClose()
  }

  const handleCustomAdd = () => {
    const amount = Number.parseInt(customAmount)
    if (amount > 0 && amount <= 5000) {
      onAddWater(amount)
      setCustomAmount("")
      setShowCustomInput(false)
      onClose()
    } else {
      Alert.alert("Invalid Amount", "Please enter a valid amount between 1ml and 5000ml")
    }
  }

  const scale = useSharedValue(1)

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />

        <Animated.View entering={SlideInDown.duration(300)} style={[styles.modal, { backgroundColor: colors.surface }]}>
          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.waterIconContainer, { backgroundColor: colors.primary + "20" }]}>
              <Ionicons name="water" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>Add Water Intake</Text>
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
              Track your hydration throughout the day
            </Text>
          </View>

          {/* Quick Add Buttons */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Add</Text>
            <View style={styles.quickAddGrid}>
              {quickAmounts.map((amount, index) => (
                <AnimatedPressable
                  key={amount}
                  entering={FadeIn.delay(index * 100)}
                  style={[styles.quickButton, { backgroundColor: colors.background }]}
                  onPress={() => handleQuickAdd(amount)}
                >
                  <Ionicons name="add" size={20} color={colors.primary} />
                  <Text style={[styles.quickButtonText, { color: colors.text }]}>{amount}ml</Text>
                </AnimatedPressable>
              ))}
            </View>
          </View>

          {/* Drink Types */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Drink Types</Text>
            <View style={styles.drinkTypesGrid}>
              {drinkTypes.map((drink, index) => (
                <AnimatedPressable
                  key={drink.name}
                  entering={FadeIn.delay(400 + index * 100)}
                  style={[styles.drinkButton, { backgroundColor: colors.background }]}
                  onPress={() => handleQuickAdd(drink.amount)}
                >
                  <View style={[styles.drinkIcon, { backgroundColor: drink.color + "20" }]}>
                    <Ionicons name={drink.icon as any} size={20} color={drink.color} />
                  </View>
                  <Text style={[styles.drinkName, { color: colors.text }]}>{drink.name}</Text>
                  <Text style={[styles.drinkAmount, { color: colors.textSecondary }]}>{drink.amount}ml</Text>
                </AnimatedPressable>
              ))}
            </View>
          </View>

          {/* Custom Amount */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Custom Amount</Text>

            {!showCustomInput ? (
              <Pressable
                style={[styles.customButton, { backgroundColor: colors.background }]}
                onPress={() => setShowCustomInput(true)}
              >
                <Ionicons name="create" size={20} color={colors.primary} />
                <Text style={[styles.customButtonText, { color: colors.text }]}>Enter Custom Amount</Text>
              </Pressable>
            ) : (
              <View style={styles.customInputContainer}>
                <View style={[styles.inputContainer, { backgroundColor: colors.background }]}>
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    value={customAmount}
                    onChangeText={setCustomAmount}
                    placeholder="Enter amount in ml"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="numeric"
                    autoFocus
                  />
                  <Text style={[styles.inputSuffix, { color: colors.textSecondary }]}>ml</Text>
                </View>

                <View style={styles.customButtonsRow}>
                  <Pressable
                    style={[styles.customActionButton, { backgroundColor: colors.primary }]}
                    onPress={handleCustomAdd}
                  >
                    <Text style={styles.customActionButtonText}>Add</Text>
                  </Pressable>
                  <Pressable
                    style={[styles.customActionButton, { backgroundColor: colors.textSecondary + "20" }]}
                    onPress={() => {
                      setShowCustomInput(false)
                      setCustomAmount("")
                    }}
                  >
                    <Text style={[styles.customActionButtonText, { color: colors.text }]}>Cancel</Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>

          {/* Close Button */}
          <Pressable style={[styles.closeButton, { backgroundColor: colors.textSecondary + "20" }]} onPress={onClose}>
            <Text style={[styles.closeButtonText, { color: colors.text }]}>Close</Text>
          </Pressable>
        </Animated.View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  backdrop: {
    flex: 1,
  },
  modal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: "80%",
  },
  header: {
    alignItems: "center",
    marginBottom: 24,
  },
  waterIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    textAlign: "center",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 12,
  },
  quickAddGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  quickButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
    minWidth: "45%",
    justifyContent: "center",
  },
  quickButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  drinkTypesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  drinkButton: {
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    minWidth: "22%",
    flex: 1,
  },
  drinkIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  drinkName: {
    fontSize: 12,
    fontWeight: "600",
    marginBottom: 2,
  },
  drinkAmount: {
    fontSize: 10,
  },
  customButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  customButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  customInputContainer: {
    gap: 12,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: "500",
  },
  inputSuffix: {
    fontSize: 16,
    fontWeight: "500",
  },
  customButtonsRow: {
    flexDirection: "row",
    gap: 12,
  },
  customActionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  customActionButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "white",
  },
  closeButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 12,
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
})
