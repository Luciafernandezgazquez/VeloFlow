import { Stack } from "expo-router";
import { useReducedMotion } from "react-native-reanimated";
import { colors, motion } from "@/design/flow";

/** Calendar: month → day, inside the tabs so the bottom nav stays. Same 220 ms crossfade as everywhere. */
export default function CalendarStack() {
  const reduceMotion = useReducedMotion();
  return <Stack screenOptions={{
    headerShown: false, contentStyle: { backgroundColor: colors.bg },
    animation: reduceMotion ? "none" : "fade", animationDuration: motion.duration,
  }}>
    <Stack.Screen name="index" />
    <Stack.Screen name="[date]" options={{ animationMatchesGesture: true }} />
  </Stack>;
}
