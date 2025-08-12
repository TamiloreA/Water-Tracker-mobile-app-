"use client"

import { signupRequest } from "@/lib/auth"
import { useTheme } from "@/providers/ThemeProvider"
import { Ionicons } from "@expo/vector-icons"
import { router } from "expo-router"
import { useState } from "react"
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native"
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated"
import { SafeAreaView } from "react-native-safe-area-context"

export default function SignupScreen() {
  const { colors } = useTheme()
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [agreeTerms, setAgreeTerms] = useState(false)

  const handleSignup = async () => {
    if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }
    if (!agreeTerms) {
      Alert.alert("Error", "Please agree to the Terms of Service and Privacy Policy");
      return;
    }
  
    try {
      setIsLoading(true);
      await signupRequest({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      // success → go to onboarding
      router.replace("/onboarding");
    } catch (err: any) {
      // Friendly errors based on backend codes
      const msg =
        err?.response?.status === 409 ? "Email already in use" :
        err?.response?.status === 400 ? "Please check your inputs" :
        "Something went wrong. Please try again.";
      Alert.alert("Signup failed", msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSocialSignup = (provider: string) => {
    Alert.alert("Social Signup", `${provider} signup coming soon!`)
  }

  const updateFormData = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === "ios" ? "padding" : "height"}>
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

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            {/* Header */}
            <Animated.View entering={FadeInDown.delay(100)} style={styles.header}>
              <View style={[styles.logoContainer, { backgroundColor: colors.primary + "20" }]}>
                <Ionicons name="water" size={32} color={colors.primary} />
              </View>
              <Text style={[styles.title, { color: colors.text }]}>Create Account</Text>
              <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
                Join thousands of users on their hydration journey
              </Text>
            </Animated.View>

            {/* Signup Form */}
            <Animated.View entering={FadeInDown.delay(200)} style={styles.form}>
              {/* Name Input */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Full Name</Text>
                <View style={[styles.inputContainer, { backgroundColor: colors.surface }]}>
                  <Ionicons name="person" size={20} color={colors.textSecondary} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    value={formData.name}
                    onChangeText={(value) => updateFormData("name", value)}
                    placeholder="Enter your full name"
                    placeholderTextColor={colors.textSecondary}
                  />
                </View>
              </View>

              {/* Email Input */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Email</Text>
                <View style={[styles.inputContainer, { backgroundColor: colors.surface }]}>
                  <Ionicons name="mail" size={20} color={colors.textSecondary} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    value={formData.email}
                    onChangeText={(value) => updateFormData("email", value)}
                    placeholder="Enter your email"
                    placeholderTextColor={colors.textSecondary}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              </View>

              {/* Password Input */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Password</Text>
                <View style={[styles.inputContainer, { backgroundColor: colors.surface }]}>
                  <Ionicons name="lock-closed" size={20} color={colors.textSecondary} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    value={formData.password}
                    onChangeText={(value) => updateFormData("password", value)}
                    placeholder="Create a password"
                    placeholderTextColor={colors.textSecondary}
                    secureTextEntry={!showPassword}
                  />
                  <Pressable onPress={() => setShowPassword(!showPassword)}>
                    <Ionicons name={showPassword ? "eye-off" : "eye"} size={20} color={colors.textSecondary} />
                  </Pressable>
                </View>
              </View>

              {/* Confirm Password Input */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, { color: colors.text }]}>Confirm Password</Text>
                <View style={[styles.inputContainer, { backgroundColor: colors.surface }]}>
                  <Ionicons name="lock-closed" size={20} color={colors.textSecondary} />
                  <TextInput
                    style={[styles.input, { color: colors.text }]}
                    value={formData.confirmPassword}
                    onChangeText={(value) => updateFormData("confirmPassword", value)}
                    placeholder="Confirm your password"
                    placeholderTextColor={colors.textSecondary}
                    secureTextEntry={!showConfirmPassword}
                  />
                  <Pressable onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                    <Ionicons name={showConfirmPassword ? "eye-off" : "eye"} size={20} color={colors.textSecondary} />
                  </Pressable>
                </View>
              </View>

              {/* Terms Agreement */}
              <View style={styles.termsRow}>
                <Pressable style={styles.termsCheckbox} onPress={() => setAgreeTerms(!agreeTerms)}>
                  <View
                    style={[
                      styles.checkbox,
                      {
                        backgroundColor: agreeTerms ? colors.primary : "transparent",
                        borderColor: colors.primary,
                      },
                    ]}
                  >
                    {agreeTerms && <Ionicons name="checkmark" size={14} color="white" />}
                  </View>
                </Pressable>
                <Text style={[styles.termsText, { color: colors.textSecondary }]}>
                  I agree to the <Text style={{ color: colors.primary }}>Terms of Service</Text> and{" "}
                  <Text style={{ color: colors.primary }}>Privacy Policy</Text>
                </Text>
              </View>

              {/* Signup Button */}
              <Pressable
                style={[
                  styles.signupButton,
                  {
                    backgroundColor: colors.primary,
                    opacity: agreeTerms ? 1 : 0.6,
                  },
                ]}
                onPress={handleSignup}
                disabled={isLoading || !agreeTerms}
              >
                <Text style={styles.signupButtonText}>{isLoading ? "Creating Account..." : "Create Account"}</Text>
              </Pressable>

              {/* Divider */}
              <View style={styles.divider}>
                <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
                <Text style={[styles.dividerText, { color: colors.textSecondary }]}>Or continue with</Text>
                <View style={[styles.dividerLine, { backgroundColor: colors.border }]} />
              </View>

              {/* Social Signup */}
              <View style={styles.socialButtons}>
                <Pressable
                  style={[styles.socialButton, { backgroundColor: colors.surface }]}
                  onPress={() => handleSocialSignup("Google")}
                >
                  <Ionicons name="logo-google" size={20} color="#4285F4" />
                  <Text style={[styles.socialButtonText, { color: colors.text }]}>Google</Text>
                </Pressable>

                <Pressable
                  style={[styles.socialButton, { backgroundColor: colors.surface }]}
                  onPress={() => handleSocialSignup("Apple")}
                >
                  <Ionicons name="logo-apple" size={20} color={colors.text} />
                  <Text style={[styles.socialButtonText, { color: colors.text }]}>Apple</Text>
                </Pressable>
              </View>
            </Animated.View>

            {/* Login Link */}
            <Animated.View entering={FadeInDown.delay(300)} style={styles.footer}>
              <Text style={[styles.footerText, { color: colors.textSecondary }]}>Already have an account? </Text>
              <Pressable onPress={() => router.push("/auth/login")}>
                <Text style={[styles.footerLink, { color: colors.primary }]}>Sign In</Text>
              </Pressable>
            </Animated.View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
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
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    lineHeight: 22,
  },
  form: {
    marginBottom: 40,
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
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
  termsRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 24,
    gap: 12,
  },
  termsCheckbox: {
    marginTop: 2,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  termsText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
  },
  signupButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 24,
  },
  signupButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    gap: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 14,
  },
  socialButtons: {
    flexDirection: "row",
    gap: 12,
  },
  socialButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  socialButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  footerText: {
    fontSize: 16,
  },
  footerLink: {
    fontSize: 16,
    fontWeight: "600",
  },
})
