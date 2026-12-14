import { Pressable, StyleSheet, View } from "react-native";
import { Arrow } from "@/components/ui/shapes";
import { Headline, Txt } from "@/components/ui/text";
import { modes, radius, type TravelMode } from "@/design/flow";

// Figma v2 02: a flat colour block per mode, arrow bottom-left, live total bottom-right.
export function ModeCard({ mode, total, hint, onPress }: {
  mode: TravelMode; total: number | null; hint: string; onPress: () => void;
}) {
  const theme = modes[mode];
  const label = mode === "bike" ? "i need a bike" : "i need a spot";
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} onPress={onPress}
    style={({ pressed }) => [styles.card, { backgroundColor: theme.surface }, pressed && styles.pressed]}>
    <View style={styles.title}>
      <Headline lines={["i need", mode === "bike" ? "a bike" : "a spot"]} second={theme.accentText} />
      <Txt variant="caption" style={styles.hint}>{hint}</Txt>
    </View>
    <View style={styles.bottom}>
      <Arrow size={68} angle={mode === "bike" ? 0 : 90} />
      {total !== null && <Txt variant="numberXL" adjustsFontSizeToFit numberOfLines={1} style={styles.number}>
        {String(total)}</Txt>}
    </View>
  </Pressable>;
}

const styles = StyleSheet.create({
  card: { minHeight: 250, borderRadius: radius.large, paddingTop: 22, paddingHorizontal: 24, paddingBottom: 18,
    justifyContent: "space-between", gap: 16 },
  pressed: { transform: [{ scale: 0.975 }] },
  title: { gap: 6 },
  hint: { opacity: 0.75 },
  bottom: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 12 },
  number: { flexShrink: 1, textAlign: "right" },
});

