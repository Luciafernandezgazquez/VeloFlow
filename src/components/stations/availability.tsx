import { StyleSheet, View } from "react-native";
import { colors } from "@/design/flow";

// PLAN §6.7: filled circles = bikes, outlined circles = free docks. Capped at 10 marks; the exact number
// is always shown next to it, so the graphic never carries meaning on its own.
export function AvailabilityDots({ count, kind, color }: { count: number | null; kind: "bike" | "spot"; color: string }) {
  if (count === null) return null;
  const marks = Math.min(10, count);
  return <View style={styles.row} accessible={false} importantForAccessibility="no-hide-descendants">
    {Array.from({ length: marks }, (_, i) => <View key={i}
      style={[styles.dot, kind === "bike" ? { backgroundColor: color } : { borderWidth: 2, borderColor: color }]} />)}
    {count > 10 && <View style={[styles.more, { backgroundColor: color }]} />}
  </View>;
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: 5, alignItems: "center" },
  dot: { width: 12, height: 12, borderRadius: 6 },
  more: { width: 4, height: 4, borderRadius: 2, marginLeft: 2, opacity: 0.8 },
});

export const dotColors = { onCoral: colors.white, onMint: colors.ink };
