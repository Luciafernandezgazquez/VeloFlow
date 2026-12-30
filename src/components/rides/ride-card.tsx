import { Pressable, StyleSheet, View } from "react-native";
import { Txt } from "@/components/ui/text";
import { colors, radius, STACK_OVERLAP } from "@/design/flow";
import { formatEuro } from "@/services/pricing";
import { brusselsClock, formatMinutes } from "@/services/time";
import type { CalendarRide } from "@/state/month-rides";

/** Accent colours for ride cards, in order (favourites-style: accents only). */
export const RIDE_COLORS = [colors.lilac, colors.yellow, colors.sand, colors.mint];

export const rideMinutes = (ride: { startedAt: string; endedAt: string }) =>
  (new Date(ride.endedAt).getTime() - new Date(ride.startedAt).getTime()) / 60_000;

/** One ride, as a stacked v2 card (like StationCard): route, times, estimated cost as the big number. */
export function RideCard({ ride, color, first, last, onDelete }: {
  ride: CalendarRide; color: string; first: boolean; last: boolean; onDelete: () => void;
}) {
  const times = `${brusselsClock(new Date(ride.startedAt))} – ${brusselsClock(new Date(ride.endedAt))}`;
  const duration = formatMinutes(rideMinutes(ride));
  const cost = ride.costCents === null ? "–" : formatEuro(ride.costCents);
  return <View accessible={false} style={[styles.card, { backgroundColor: color },
    !first && { marginTop: -STACK_OVERLAP, paddingTop: 18 + STACK_OVERLAP }, last && styles.last]}>
    <View style={styles.bottom}>
      <View style={styles.name} accessible
        accessibilityLabel={`${ride.startStationName} to ${ride.endStationName}, ${times}, ${duration}, ` +
          `${ride.costCents === null ? "cost unknown" : `${cost} estimated`}${ride.synced ? "" : ", not synced yet"}`}>
        <Txt variant="card" numberOfLines={2}>{ride.startStationName} → {ride.endStationName}</Txt>
        <Txt variant="caption" style={styles.soft}>{times} · {duration}</Txt>
        {!ride.synced && <Txt variant="caption">not synced yet</Txt>}
      </View>
      <View style={styles.right}>
        <Txt variant="number" style={styles.cost} adjustsFontSizeToFit numberOfLines={1}>{cost}</Txt>
        <Txt variant="caption" style={styles.soft}>estimated</Txt>
      </View>
    </View>
    <Pressable accessibilityRole="button" accessibilityLabel={`Delete ride from ${ride.startStationName}`}
      hitSlop={10} onPress={onDelete} style={({ pressed }) => [styles.delete, pressed && styles.pressed]}>
      <Txt variant="caption">delete</Txt>
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, paddingTop: 18, paddingHorizontal: 20, paddingBottom: 14 + STACK_OVERLAP, gap: 10 },
  last: { paddingBottom: 16 },
  bottom: { flexDirection: "row", alignItems: "flex-end", gap: 12 },
  name: { flex: 1, gap: 3, paddingBottom: 4 },
  right: { alignItems: "flex-end", maxWidth: "45%" },
  cost: { fontSize: 48, lineHeight: 50, letterSpacing: -2, textAlign: "right" },
  soft: { opacity: 0.7 },
  delete: { alignSelf: "flex-start", paddingVertical: 4, borderBottomWidth: 1, borderColor: colors.ink },
  pressed: { opacity: 0.6 },
});
