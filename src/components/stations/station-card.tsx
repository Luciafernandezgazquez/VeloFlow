import { Pressable, StyleSheet, View } from "react-native";
import { ArrowCircle, LetterBadge } from "@/components/ui/shapes";
import { Txt } from "@/components/ui/text";
import { colors, radius, STACK_OVERLAP } from "@/design/flow";

// Figma v2 "Station card": stacked colour card. Cards overlap by 28 px; the first one sits on top.
export function StationCard({ letter, color, name, meta, warning, count, unit, distance, angle, first, last, onPress }: {
  letter: string;
  color: string;
  name: string;
  meta: string;
  warning?: string;
  count: number | null;
  /** Spoken unit, e.g. "bikes". */
  unit: string;
  distance?: string;
  /** Screen angle toward the station (see `bearingDegrees`). */
  angle?: number;
  first: boolean;
  last: boolean;
  onPress: () => void;
}) {
  return <Pressable onPress={onPress} accessibilityRole="button" accessibilityHint="Opens station details"
    accessibilityLabel={`${letter}. ${name}, ${count === null ? `${unit} unknown` : `${count} ${unit}`}` +
      `${distance ? `, ${distance} away` : ""}, ${meta}${warning ? `, ${warning}` : ""}`}
    style={({ pressed }) => [styles.card, { backgroundColor: color },
      color === colors.white && styles.whiteCard,
      !first && { marginTop: -STACK_OVERLAP, paddingTop: 18 + STACK_OVERLAP },
      last && styles.last, pressed && styles.pressed]}>
    <View style={styles.top}>
      <LetterBadge letter={letter} />
      {distance !== undefined && <View style={styles.direction}>
        <Txt variant="label">{distance}</Txt>
        {angle !== undefined && <ArrowCircle angle={angle} />}
      </View>}
    </View>
    <View style={styles.bottom}>
      <View style={styles.name}>
        <Txt variant="card" numberOfLines={2}>{name}</Txt>
        <Txt variant="caption" style={styles.soft}>{meta}</Txt>
        {warning && <Txt variant="caption">{warning}</Txt>}
      </View>
      <Txt variant="number" style={styles.count}>{count === null ? "?" : String(count)}</Txt>
    </View>
  </Pressable>;
}

const styles = StyleSheet.create({
  card: { borderRadius: radius.card, paddingTop: 18, paddingHorizontal: 20, paddingBottom: 18 + STACK_OVERLAP, gap: 14 },
  whiteCard: { borderWidth: 1, borderColor: colors.line },
  last: { paddingBottom: 20 },
  pressed: { opacity: 0.92 },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  direction: { flexDirection: "row", alignItems: "center", gap: 8 },
  bottom: { flexDirection: "row", alignItems: "flex-end", gap: 12 },
  name: { flex: 1, gap: 3, paddingBottom: 4 },
  soft: { opacity: 0.7 },
  count: { textAlign: "right" },
});
