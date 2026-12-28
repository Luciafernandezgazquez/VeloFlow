import { Stack } from "expo-router";
import { colors } from "@/design/flow";

// Login routes. Only reachable while logged out (Stack.Protected in src/app/_layout.tsx).
export default function LoginLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
    {/* The first login screen has nothing behind it: no swipe back into the app after logging out. */}
    <Stack.Screen name="index" options={{ gestureEnabled: false }} />
    <Stack.Screen name="code" />
  </Stack>;
}
