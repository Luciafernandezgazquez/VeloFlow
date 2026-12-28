import { useState } from "react";
import { type LayoutChangeEvent, Pressable, StyleSheet, View } from "react-native";
import { Arrow } from "@/components/ui/shapes";
import { Headline, Txt } from "@/components/ui/text";
import { modes, radius, type TravelMode } from "@/design/flow";

// Design sizes (Figma v2 02). On a short card everything scales down from these, never up.
const NUMBER_MAX = 128;
const ARROW_MAX = 68;
const NUMBER_MIN = 32;

// Figma v2 02: a flat colour block per mode, title top-left, arrow bottom-left, live total bottom-right.
// It fills the height Home gives it and sizes the big number to fit, so Home never has to scroll.
export function ModeCard({ mode, total, hint, onPress, compact = false }: {
  mode: TravelMode; total: number | null; hint: string; onPress: () => void;
  /** Short screens: slightly smaller title and tighter padding. */
  compact?: boolean;
}) {
  const theme = modes[mode];
  const label = mode === "bike" ? "i need a bike" : "i need a spot";
  const [cardHeight, setCardHeight] = useState(0);
  const [titleHeight, setTitleHeight] = useState(0);

  const pad = compact ? styles.padCompact : styles.pad;
  const gap = compact ? 8 : 16;
  const verticalPadding = (pad.paddingTop ?? 0) + (pad.paddingBottom ?? 0);
  // ~40% of the card, capped at the design size, and never more than the room left under the title.
  const room = cardHeight - verticalPadding - titleHeight - gap;
  const numberSize = cardHeight ? Math.max(NUMBER_MIN, Math.min(NUMBER_MAX, Math.round(cardHeight * 0.4), Math.floor(room / 0.97))) : NUMBER_MAX;
  const arrowSize = Math.round(ARROW_MAX * numberSize / NUMBER_MAX);

  const measure = (set: (h: number) => void) => (e: LayoutChangeEvent) => set(Math.round(e.nativeEvent.layout.height));

  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={hint} onPress={onPress}
    onLayout={measure(setCardHeight)}
    style={({ pressed }) => [styles.card, pad, { backgroundColor: theme.surface, gap }, pressed && styles.pressed]}>
    <View style={styles.title} onLayout={measure(setTitleHeight)}>
      <Headline lines={["i need", mode === "bike" ? "a bike" : "a spot"]} second={theme.accentText} size={compact ? 28 : undefined} />
      <Txt variant="caption" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={styles.hint}>{hint}</Txt>
    </View>
    <View style={styles.bottom}>
      <Arrow size={arrowSize} angle={mode === "bike" ? 0 : 90} />
      {total !== null && <Txt variant="numberXL" adjustsFontSizeToFit numberOfLines={1} maxFontSizeMultiplier={1}
        style={[styles.number, { fontSize: numberSize, lineHeight: Math.round(numberSize * 0.97), letterSpacing: -numberSize * 0.047 }]}>
        {String(total)}</Txt>}
    </View>
  </Pressable>;
}

const styles = StyleSheet.create({
  // flex: 1 — Home splits the free height between the two cards; overflow stays inside the card.
  card: { flex: 1, minHeight: 0, borderRadius: radius.large, justifyContent: "space-between", overflow: "hidden" },
  pad: { paddingTop: 22, paddingHorizontal: 24, paddingBottom: 18 },
  padCompact: { paddingTop: 16, paddingHorizontal: 20, paddingBottom: 12 },
  pressed: { transform: [{ scale: 0.975 }] },
  title: { gap: 6 },
  hint: { opacity: 0.75 },
  bottom: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 12 },
  number: { flexShrink: 1, textAlign: "right" },
});
