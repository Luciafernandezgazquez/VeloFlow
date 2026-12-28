import { Stack } from "expo-router";
import { useReducedMotion } from "react-native-reanimated";
import { colors, motion } from "@/design/flow";

/** The home tab: choose mode → Nearby, with the same 220 ms crossfade as everything else. */
export default function HomeStack() {
  const reduceMotion = useReducedMotion();
  return <Stack screenOptions={{
    headerShown: false, contentStyle: { backgroundColor: colors.bg },
    animation: reduceMotion ? "none" : "fade", animationDuration: motion.duration,
  }}>
    <Stack.Screen name="index" />
    {/* Swipe back to choose mode fades too. */}
    <Stack.Screen name="nearby" options={{ animationMatchesGesture: true }} />
  </Stack>;
}
