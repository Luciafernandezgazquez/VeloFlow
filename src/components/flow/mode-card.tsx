import { Pressable, StyleSheet, View } from "react-native";
import { Icon } from "@/components/ui/icon";
import { Txt } from "@/components/ui/text";
import { colors, modes, radius, type TravelMode } from "@/design/flow";

// Figma 02: one of the two big mode cards. Bike = terracotta + white, spot = mint + ink.
export function ModeCard({ mode, hint, onPress }: { mode: TravelMode; hint: string; onPress: () => void }) {
  const theme = modes[mode];
  const foreground = mode === "bike" ? colors.white : colors.ink;
  return <Pressable accessibilityRole="button" accessibilityLabel={theme.label} accessibilityHint={hint} onPress={onPress}
    style={({ pressed }) => [styles.card, { backgroundColor: theme.surface }, pressed && styles.pressed]}>
    <View style={styles.top}>
      <View style={[styles.iconWrap, { backgroundColor: mode === "bike" ? colors.cream : colors.white }]}>
        <Icon name={mode} size={30} color={theme.strong} />
      </View>
      <Icon name="forward" size={26} color={foreground} />
    </View>
    <View style={styles.text}>
      <Txt variant="hero" color={foreground}>{theme.label}</Txt>
      {/* 19 px bold counts as large text, so white on terracotta stays readable (WCAG large-text 3:1). */}
      <Txt variant="label" color={foreground} style={styles.hint}>{hint}</Txt>
    </View>
  </Pressable>;
}

const styles = StyleSheet.create({
  card: { minHeight: 200, borderRadius: radius.large + 4, padding: 24, justifyContent: "space-between", gap: 24 },
  pressed: { transform: [{ scale: 0.975 }] },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  iconWrap: { width: 60, height: 60, borderRadius: 30, alignItems: "center", justifyContent: "center" },
  text: { gap: 4 },
  hint: { fontSize: 19, lineHeight: 24 },
});
