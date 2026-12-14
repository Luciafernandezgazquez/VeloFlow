import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, modes, radius, type TravelMode } from "@/design/flow";
import { useFavourites } from "@/state/favourites";
import { CircleButton } from "./button";
import { Txt } from "./text";

const TICKS = 34;

// Figma v2 "Dock": favourites · ruler dial (tap to switch bikes ↔ docks) · starting point.
export function Dock({ mode, onModeChange, label }: {
  mode?: TravelMode;
  /** When set, the dial switches mode. Without it the dial is a quiet label (home screen). */
  onModeChange?: (mode: TravelMode) => void;
  label?: string;
}) {
  const insets = useSafeAreaInsets();
  const { ids } = useFavourites();
  const text = label ?? (mode ? modes[mode].dial : "antwerp");
  const next = mode === "bike" ? "docks" : "bikes";
  return <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }]}>
    <View style={styles.dock}>
      <CircleButton icon={ids.length ? "heartFill" : "heart"} color={ids.length ? colors.coralDeep : colors.ink}
        label={`Favourites, ${ids.length} saved`} onPress={() => router.push("/favourites")} />
      <Pressable disabled={!onModeChange || !mode} onPress={() => mode && onModeChange?.(mode === "bike" ? "spot" : "bike")}
        accessibilityRole={onModeChange ? "button" : "text"}
        accessibilityLabel={onModeChange ? `Showing ${text}. Switch to ${next}` : text}
        style={({ pressed }) => [styles.dial, pressed && styles.pressed]}>
        <View style={styles.ticks} pointerEvents="none">
          {Array.from({ length: TICKS }, (_, i) => <View key={i} style={[styles.tick, i % 5 === 0 && styles.tickLong]} />)}
        </View>
        <View style={[styles.ticks, styles.ticksBottom]} pointerEvents="none">
          {Array.from({ length: TICKS }, (_, i) => <View key={i} style={[styles.tick, i % 5 === 0 && styles.tickLong]} />)}
        </View>
        <View style={styles.needle} />
        <Txt variant="label" style={styles.dialLabel}>{text}</Txt>
      </Pressable>
      <CircleButton icon="location" label="Change starting point"
        onPress={() => router.push({ pathname: "/origin", params: { from: "nearby" } })} />
    </View>
  </View>;
}

/** Space to leave at the bottom of scroll content so the dock never covers it. */
export const DOCK_SPACE = 104;

const styles = StyleSheet.create({
  wrap: { position: "absolute", left: 16, right: 16, alignItems: "center" },
  dock: {
    width: "100%", maxWidth: 420, height: 72, borderRadius: radius.pill, backgroundColor: colors.card,
    flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 10,
    shadowColor: "#000", shadowOpacity: 0.08, shadowRadius: 24, shadowOffset: { width: 0, height: 8 }, elevation: 6,
  },
  dial: { flex: 1, height: 52, marginHorizontal: 10, borderRadius: radius.pill, backgroundColor: colors.bg,
    alignItems: "center", justifyContent: "center", overflow: "hidden" },
  pressed: { opacity: 0.8 },
  ticks: { position: "absolute", top: 0, left: 10, right: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
  ticksBottom: { top: undefined, bottom: 0, alignItems: "flex-end" },
  tick: { width: 1, height: 7, backgroundColor: "rgba(38,38,38,0.25)" },
  tickLong: { height: 13 },
  needle: { position: "absolute", top: 0, bottom: 0, width: 2, backgroundColor: colors.red },
  dialLabel: { backgroundColor: colors.bg, paddingHorizontal: 8 },
});
