import { Tabs } from "expo-router";
import { useReducedMotion } from "react-native-reanimated";
import { BottomNav } from "@/components/ui/bottom-nav";
import { colors, motion } from "@/design/flow";

// Open on Home, not on the first tab in the bar (favourites). Back (Android) from another tab returns to Home.
export const unstable_settings = { initialRouteName: "(home)" };

/** Real tabs: switching keeps each tab's screen and scroll position, with the app's one 220 ms crossfade. */
export default function TabsLayout() {
  const reduceMotion = useReducedMotion();
  return <Tabs backBehavior="initialRoute" tabBar={props => <BottomNav {...props} />} screenOptions={{
    headerShown: false,
    sceneStyle: { backgroundColor: colors.bg },
    animation: reduceMotion ? "none" : "fade",
    transitionSpec: { animation: "timing", config: { duration: motion.duration, easing: motion.navEasing } },
  }}>
    <Tabs.Screen name="favourites" />
    <Tabs.Screen name="(home)" />
    <Tabs.Screen name="help" />
    <Tabs.Screen name="you" />
    {/* Opened from the top nav, not the bar: the bar stays visible with no active slot. */}
    <Tabs.Screen name="calendar" />
  </Tabs>;
}
