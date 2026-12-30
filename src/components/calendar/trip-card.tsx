import { Pressable, StyleSheet, View } from "react-native";
import { Arrow } from "@/components/ui/shapes";
import { Txt } from "@/components/ui/text";
import { colors, fonts } from "@/design/flow";
import { brusselsClock, formatMinutes } from "@/services/time";
import type { CalendarRide } from "@/state/month-rides";
import { rideMinutes } from "@/components/rides/ride-card";
import { lineFor } from "./layout";

// Figma day screen (node 87-947): one stacked card per trip. Later cards sit on top, 18 px over the previous.
export const TRIP_COLORS = [colors.coral, colors.mint, colors.lilac, colors.yellow, colors.sand];
export const TRIP_HEIGHT = 150;
export const TRIP_OVERLAP = 18;
/** Extra height when a ride shows "not synced yet". */
export const TRIP_UNSYNCED = 18;

export const tripHeight = (ride: CalendarRide) => TRIP_HEIGHT + (ride.synced ? 0 : TRIP_UNSYNCED);
/** Height of a stack of trip cards. */
export const tripsHeight = (rides: CalendarRide[]) =>
  rides.reduce((sum, r) => sum + tripHeight(r), 0) - Math.max(0, rides.length - 1) * TRIP_OVERLAP;

export function TripCard({ ride, color, first, onLongPress }: {
  ride: CalendarRide; color: string; first: boolean; onLongPress?: () => void;
}) {
  const times = `${brusselsClock(new Date(ride.startedAt))} – ${brusselsClock(new Date(ride.endedAt))}`;
  const duration = formatMinutes(rideMinutes(ride));
  const chip = ride.costCents === null ? null : ride.costCents === 0 ? "included" : `€${(ride.costCents / 100).toFixed(2)}`;
  const label = `${times}, ${duration}, ${ride.startStationName} to ${ride.endStationName}` +
    `${chip === null ? "" : chip === "included" ? ", included in your pass" : `, ${chip} estimated`}` +
    `${ride.synced ? "" : ", not synced yet"}`;

  return <Pressable accessibilityLabel={label} onLongPress={onLongPress} delayLongPress={400}
    accessibilityActions={onLongPress ? [{ name: "delete", label: "Delete ride" }] : undefined}
    onAccessibilityAction={e => { if (e.nativeEvent.actionName === "delete") onLongPress?.(); }}
    style={[styles.card, { backgroundColor: color, height: tripHeight(ride) }, !first && { marginTop: -TRIP_OVERLAP }]}>
    <View style={styles.top}>
      <Txt style={styles.times} maxFontSizeMultiplier={1.1}>{times}</Txt>
      {chip && <View style={styles.chip}><Txt style={styles.chipText} color={colors.bg} maxFontSizeMultiplier={1.1}>{chip}</Txt></View>}
    </View>
    <Txt style={styles.duration} numberOfLines={1} maxFontSizeMultiplier={1}>{duration}</Txt>
    <View style={styles.route}>
      <Txt style={styles.station} numberOfLines={1} maxFontSizeMultiplier={1.1}>{ride.startStationName}</Txt>
      <Arrow size={18} angle={0} />
      <Txt style={styles.station} numberOfLines={1} maxFontSizeMultiplier={1.1}>{ride.endStationName}</Txt>
    </View>
    {!ride.synced && <Txt style={styles.unsynced} color={colors.greyText} maxFontSizeMultiplier={1.1}>not synced yet</Txt>}
  </Pressable>;
}

const styles = StyleSheet.create({
  card: { borderRadius: 30, paddingVertical: 18, paddingHorizontal: 20, gap: 4 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", height: 26 },
  times: { fontFamily: fonts.bodyBold, fontSize: 15, lineHeight: 20 },
  chip: { backgroundColor: colors.ink, borderRadius: 999, paddingHorizontal: 12, height: 26, justifyContent: "center" },
  chipText: { fontFamily: fonts.bodyBold, fontSize: 13, lineHeight: 17 },
  duration: { fontFamily: fonts.number, fontSize: 40, lineHeight: lineFor(40), letterSpacing: -1.2 },
  route: { flexDirection: "row", alignItems: "center", gap: 8 },
  station: { flexShrink: 1, fontFamily: fonts.display, fontSize: 18, lineHeight: lineFor(18) },
  unsynced: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 17 },
});
