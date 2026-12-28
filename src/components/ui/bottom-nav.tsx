import { router, usePathname } from "expo-router";
import { useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts, otherMode, radius } from "@/design/flow";
import { useSession } from "@/state/session";
import { NavIcon, type NavIconName } from "./nav-icon";

// Figma "navigation" · Home nav, measured from the frame (pt).
const BAR_HEIGHT = 64;
const SLOT = 76; // tab spacing; the four tabs sit centred in the bar
const CIRCLE = 48; // the active tab's circle
const RING = 6; // ink rim around the circle, so it rises out of the bar
const CIRCLE_TOP = -7; // the circle sticks out above the bar
const LIFT = BAR_HEIGHT / 2 - (CIRCLE_TOP + CIRCLE / 2); // how far the active icon rises
const ICON = 22;
const ACTIVE_ICON = 24;

/** Space to leave at the bottom of scroll content so the bar never covers it. */
export const NAV_SPACE = 96;

/** Distance from the screen's bottom edge to the bar (it sits a little into the home-indicator area). */
const barBottom = (insetBottom: number) => Math.max(insetBottom - 14, 12);

/** Exact height the bottom nav takes from the bottom of the screen, including the active circle
 *  that rises above the bar. Fixed-height screens (Home) pad by this so nothing ends up under it. */
export function navReservedHeight(insetBottom: number) {
  return barBottom(insetBottom) + BAR_HEIGHT + RING - CIRCLE_TOP;
}

/** Screens that show the bottom nav. Station detail, origin and login don't. */
const NAV_ROUTES = ["/", "/nearby", "/favourites", "/help", "/you", "/settings", "/calendar"];

const timing = { duration: 300, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System };

type Tab = { key: string; icon: NavIconName; label: string; caption: string; color: string; onPress: () => void; hint?: string };

// Tabs behave like tabs: go back to a screen that's already open instead of stacking another copy.
const go = (href: "/" | "/favourites" | "/help" | "/you") => router.dismissTo(href);

export function BottomNav() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const { mode, setMode } = useSession();
  const onNearby = pathname === "/nearby";

  const tabs: Tab[] = [
    { key: "favourites", icon: "favourites", label: "Favourites", caption: "favourites", color: colors.lilac, onPress: () => go("/favourites") },
    onNearby
      ? {
        key: "home", icon: mode === "bike" ? "bike" : "dock", label: mode === "bike" ? "Bikes" : "Docks",
        caption: mode === "bike" ? "bikes" : "docks", color: mode === "bike" ? colors.coral : colors.mint,
        // On Nearby the second tab switches mode (it replaced the old dial).
        onPress: () => setMode(otherMode(mode)), hint: `Switch to ${mode === "bike" ? "docks" : "bikes"}`,
      }
      : { key: "home", icon: "home", label: "Home", caption: "home", color: colors.white, onPress: () => go("/") },
    { key: "help", icon: "help", label: "Help", caption: "help", color: colors.yellow, onPress: () => go("/help") },
    { key: "you", icon: "you", label: "You", caption: "you", color: colors.sand, onPress: () => go("/you") },
  ];
  const active = pathname === "/favourites" ? 0 : pathname === "/" || onNearby ? 1 : pathname === "/help" ? 2 : pathname === "/you" ? 3 : -1;
  const activeColor = active >= 0 ? tabs[active]!.color : colors.white;

  // The circle slides to the active tab and rises; on Settings / Calendar no tab is active and it sinks away.
  const x = useSharedValue(Math.max(active, 0) * SLOT);
  const shown = useSharedValue(active >= 0 ? 1 : 0);
  const fill = useSharedValue(activeColor);
  useEffect(() => {
    if (active >= 0) x.set(withTiming(active * SLOT, timing));
    shown.set(withTiming(active >= 0 ? 1 : 0, timing));
    fill.set(withTiming(activeColor, timing));
  }, [active, activeColor, x, shown, fill]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ translateX: x.get() }, { translateY: (1 - shown.get()) * LIFT }, { scale: 0.6 + 0.4 * shown.get() }],
  }));
  const circleStyle = useAnimatedStyle(() => ({ backgroundColor: fill.get() }));

  if (!NAV_ROUTES.includes(pathname)) return null;

  return <View pointerEvents="box-none" style={[styles.wrap, { bottom: barBottom(insets.bottom) }]}>
    <View style={styles.bar} accessibilityRole="tablist">
      <View style={styles.slots}>
        <Animated.View pointerEvents="none" style={[styles.ring, ringStyle]}>
          <Animated.View style={[styles.circle, circleStyle]} />
        </Animated.View>
        {tabs.map((tab, i) => <TabButton key={tab.key} tab={tab} selected={i === active} />)}
      </View>
    </View>
  </View>;
}

function TabButton({ tab, selected }: { tab: Tab; selected: boolean }) {
  const lift = useSharedValue(selected ? 1 : 0);
  useEffect(() => { lift.set(withTiming(selected ? 1 : 0, timing)); }, [selected, lift]);
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -LIFT * lift.get() }] }));
  const labelStyle = useAnimatedStyle(() => ({ opacity: lift.get() }));

  return <Pressable accessibilityRole="tab" accessibilityLabel={tab.label} accessibilityState={{ selected }}
    accessibilityHint={selected ? tab.hint : undefined}
    // Tapping the open tab does nothing, except on Nearby where it switches bikes ↔ docks.
    onPress={() => { if (!selected || tab.hint) tab.onPress(); }}
    style={({ pressed }) => [styles.slot, pressed && styles.pressed]}>
    <Animated.View style={iconStyle}>
      <NavIcon name={tab.icon} size={selected ? ACTIVE_ICON : ICON} tone={selected ? "ink" : "white"} />
    </Animated.View>
    {selected && <Animated.Text allowFontScaling={false} style={[styles.label, labelStyle]}>{tab.caption}</Animated.Text>}
  </Pressable>;
}

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 16, right: 16, alignItems: "center" },
  bar: { width: "100%", maxWidth: 420, height: BAR_HEIGHT, borderRadius: radius.pill, backgroundColor: colors.ink, alignItems: "center" },
  slots: { width: SLOT * 4, height: BAR_HEIGHT, flexDirection: "row" },
  slot: { width: SLOT, height: BAR_HEIGHT, alignItems: "center", justifyContent: "center" },
  ring: {
    position: "absolute", left: (SLOT - CIRCLE) / 2 - RING, top: CIRCLE_TOP - RING,
    width: CIRCLE + RING * 2, height: CIRCLE + RING * 2, borderRadius: (CIRCLE + RING * 2) / 2,
    backgroundColor: colors.ink, alignItems: "center", justifyContent: "center",
  },
  circle: { width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2 },
  label: {
    position: "absolute", top: CIRCLE_TOP + CIRCLE + 4, fontFamily: fonts.bodySemiBold, fontSize: 10, lineHeight: 12,
    color: colors.white,
  },
  pressed: { opacity: 0.8 },
});
