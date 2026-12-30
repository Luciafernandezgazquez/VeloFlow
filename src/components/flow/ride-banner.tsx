import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Txt } from "@/components/ui/text";
import { colors, radius } from "@/design/flow";
import { rideTimer } from "@/services/rides";
import { clock } from "@/services/time";
import { useRides } from "@/state/rides";

const HEIGHT = 52;
const GAP = 8;
/** Extra room the banner takes above the bottom nav while a ride is active. */
export const RIDE_BANNER_SPACE = HEIGHT + GAP;

/** Slim ink banner above the bottom nav while a ride is active, on every tab. */
export function RideBanner() {
  const { active } = useRides();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [active]);
  if (!active) return null;

  return <View style={styles.banner}>
    {/* Screen readers get the start time instead of a label that changes every second. */}
    <View style={styles.text} accessible
      accessibilityLabel={`Riding from ${active.startStationName} since ${clock(new Date(active.startedAt))}`}>
      <Txt variant="label" color={colors.white} numberOfLines={1} style={styles.flex}>
        riding from {active.startStationName}
      </Txt>
      <Txt variant="label" color={colors.white} style={styles.timer}> · {rideTimer(active.startedAt, now)}</Txt>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel="End ride" accessibilityHint="Choose the station where you return the bike"
      hitSlop={8} onPress={() => router.push("/ride/end")}
      style={({ pressed }) => [styles.end, pressed && styles.pressed]}>
      <Txt variant="label">end ride</Txt>
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  banner: {
    width: "100%", maxWidth: 420, height: HEIGHT, marginBottom: GAP, borderRadius: radius.pill,
    backgroundColor: colors.ink, flexDirection: "row", alignItems: "center", gap: 12, paddingLeft: 20, paddingRight: 8,
  },
  text: { flex: 1, flexDirection: "row", alignItems: "center" },
  flex: { flexShrink: 1 },
  timer: { fontVariant: ["tabular-nums"] },
  end: { height: 36, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: colors.bg, justifyContent: "center" },
  pressed: { opacity: 0.7 },
});
