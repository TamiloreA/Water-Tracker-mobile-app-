import { Ionicons } from "@expo/vector-icons"
import { StyleSheet, View } from "react-native"
import Animated, { useAnimatedStyle, withSequence, withSpring, withTiming } from "react-native-reanimated"

interface WaterDropAnimationProps {
  style?: any
}

export function WaterDropAnimation({ style }: WaterDropAnimationProps) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: withSequence(withTiming(-20, { duration: 300 }), withSpring(0, { damping: 8 })),
      },
      {
        scale: withSequence(withTiming(1.2, { duration: 200 }), withSpring(1, { damping: 8 })),
      },
    ],
  }))

  return (
    <Animated.View style={[styles.container, style, animatedStyle]}>
      <View style={styles.droplet}>
        <Ionicons name="water" size={24} color="rgba(255, 255, 255, 0.8)" />
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 20,
    right: 20,
    zIndex: 10,
  },
  droplet: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
})
