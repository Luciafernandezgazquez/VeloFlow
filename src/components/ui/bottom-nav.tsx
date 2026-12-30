import type { BottomTabBarProps } from "expo-router/js-tabs";
import { usePathname } from "expo-router";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, motion, otherMode, radius } from "@/design/flow";
import { RideBanner, RIDE_BANNER_SPACE } from "@/components/flow/ride-banner";
import { useRides } from "@/state/rides";
import { useSession } from "@/state/session";
import { NavIcon, type NavIconName } from "./nav-icon";

// Figma "navigation" · Home nav, measured from the frame (pt).
const BAR_HEIGHT = 64;
const SLOT = 76; // tab spacing; the four tabs sit centred in the bar
const CIRCLE = 48; // the active tab's circle
const RING = 6; // ink rim around the circle, so it rises out of the bar
const CIRCLE_TOP = -7; // the raised circle sticks out above the bar
const RING_SIZE = CIRCLE + RING * 2;
const LIFT = BAR_HEIGHT / 2 - (CIRCLE_TOP + CIRCLE / 2); // how far the active circle rises from the bar's centre
const ICON = 22;
const ACTIVE_ICON = 24;

/** Space to leave at the bottom of scroll content so the bar never covers it. */
export const NAV_SPACE = 96;

/** NAV_SPACE plus the ride banner while a ride is active. Use this under scroll content on tab screens. */
export function useNavSpace() {
  return NAV_SPACE + (useRides().active ? RIDE_BANNER_SPACE : 0);
}

/** Distance from the screen's bottom edge to the bar (it sits a little into the home-indicator area). */
const barBottom = (insetBottom: number) => Math.max(insetBottom - 14, 12);

/** Exact height the bottom nav takes from the bottom of the screen, including the active circle
 *  that rises above the bar. Fixed-height screens (Home) pad by this so nothing ends up under it. */
export function navReservedHeight(insetBottom: number, riding = false) {
  return barBottom(insetBottom) + BAR_HEIGHT + RING - CIRCLE_TOP + (riding ? RIDE_BANNER_SPACE : 0);
}

const timing = { duration: motion.duration, easing: motion.easing, reduceMotion: ReduceMotion.System };

/** The four slots of the bar. Other tabs (calendar) are opened from the top nav and have no slot. */
const SLOTS = ["favourites", "(home)", "help", "you"];

type Tab = { icon: NavIconName; label: string; caption: string; hint?: string };

/** The tab bar of src/app/(tabs). Always four slots: favourites · home (or bikes/docks on Nearby) · help · you. */
export function BottomNav({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { mode, setMode } = useSession();
  const onNearby = pathname === "/nearby";

  const tabFor = (name: string): Tab => {
    switch (name) {
      case "favourites": return { icon: "favourites", label: "Favourites", caption: "favourites" };
      case "help": return { icon: "help", label: "Help", caption: "help" };
      case "you": return { icon: "you", label: "You", caption: "you" };
      default:
        // The home slot never disappears: the house, or the bike / P while Nearby is showing.
        return onNearby
          ? mode === "bike"
            ? { icon: "bike", label: "Bikes", caption: "bikes", hint: "Switch to docks" }
            : { icon: "dock", label: "Docks", caption: "docks", hint: "Switch to bikes" }
          : { icon: "home", label: "Home", caption: "home" };
    }
  };

  return <View pointerEvents="box-none" style={[styles.wrap, { bottom: barBottom(insets.bottom) }]}>
    <RideBanner />
    <View style={styles.bar} accessibilityRole="tablist">
      <View style={styles.slots}>
        {state.routes.map((route, i) => {
          if (!SLOTS.includes(route.name)) return null;
          const focused = state.index === i;
          const tab = tabFor(route.name);
          const press = () => {
            const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (event.defaultPrevented) return;
            // On Nearby the open home tab switches bikes ↔ docks (it replaced the old dial). Other open tabs do nothing.
            if (focused) { if (tab.hint) setMode(otherMode(mode)); return; }
            navigateToTab(route.key);
          };
          return <TabButton key={route.key} tab={tab} selected={focused} onPress={press} />;
        })}
      </View>
    </View>
  </View>;
}

/** One slot. When it becomes active its circle rises out of the bar; when it stops being active it sinks back in. */
function TabButton({ tab, selected, onPress }: { tab: Tab; selected: boolean; onPress: () => void }) {
  const rise = useSharedValue(selected ? 1 : 0);
  useEffect(() => { rise.set(withTiming(selected ? 1 : 0, timing)); }, [selected, rise]);

  const lifted = useAnimatedStyle(() => ({ transform: [{ translateY: -LIFT * rise.get() }] }));
  const circle = useAnimatedStyle(() => ({
    opacity: rise.get(), transform: [{ scale: 0.5 + 0.5 * rise.get() }],
  }));
  const activeIcon = useAnimatedStyle(() => ({ opacity: rise.get() }));
  const idleIcon = useAnimatedStyle(() => ({ opacity: 1 - rise.get() }));

  return <Pressable accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{ selected }}
    accessibilityHint={selected ? tab.hint : undefined} onPress={onPress}
    style={({ pressed }) => [styles.slot, pressed && styles.pressed]}>
    <Animated.View pointerEvents="none" style={[styles.ring, lifted]}>
      <Animated.View style={[styles.circle, circle]} />
      <Animated.View style={[styles.icon, idleIcon]}><NavIcon name={tab.icon} size={ICON} tone="white" /></Animated.View>
      <Animated.View style={[styles.icon, activeIcon]}><NavIcon name={tab.icon} size={ACTIVE_ICON} tone="ink" /></Animated.View>
    </Animated.View>
    <Animated.Text allowFontScaling={false} style={[styles.label, activeIcon]}>{selected ? tab.caption : ""}</Animated.Text>
  </Pressable>;
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 16, right: 16, alignItems: "center" },
  bar: { width: "100%", maxWidth: 420, height: BAR_HEIGHT, borderRadius: radius.pill, backgroundColor: colors.ink, alignItems: "center" },
  slots: { width: SLOT * 4, height: BAR_HEIGHT, flexDirection: "row" },
  slot: { width: SLOT, height: BAR_HEIGHT, alignItems: "center" },
  // Sits on the bar's centre line; rising lifts it so the circle sticks out above the bar.
  ring: {
    position: "absolute", top: (BAR_HEIGHT - RING_SIZE) / 2, width: RING_SIZE, height: RING_SIZE,
    borderRadius: RING_SIZE / 2, backgroundColor: colors.ink, alignItems: "center", justifyContent: "center",
  },
  // Same on every tab: the app background, with the ink icon on top.
  circle: { position: "absolute", width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, backgroundColor: colors.bg },
  icon: { position: "absolute" },
  label: {
    position: "absolute", top: CIRCLE_TOP + CIRCLE + 4, fontFamily: fonts.bodySemiBold, fontSize: 10, lineHeight: 12,
    color: colors.white,
  },
  pressed: { opacity: 0.8 },
});
