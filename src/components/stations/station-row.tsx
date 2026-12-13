import { Pressable, StyleSheet, View } from "react-native";
import { Icon } from "@/components/ui/icon";
import { Txt } from "@/components/ui/text";
import { colors, modes, radius, type TravelMode } from "@/design/flow";

// Figma component "Station row": the badge shows the number that matters for the chosen mode.
export function StationRow({ mode, count, name, meta, favourite, onPress, warning }: {
  mode: TravelMode;
  count: number | null;
  name: string;
  meta: string;
  favourite?: boolean;
  warning?: string;
  onPress: () => void;
}) {
  const theme = modes[mode];
  const unit = count === 1 ? theme.unitOne : theme.unit;
  const countLabel = count === null ? `${theme.unit} unknown` : `${count} ${unit}`;
  // Bike badge: deep terracotta + white (5.8:1). Spot badge: mint + ink.
  const badgeText = mode === "bike" ? colors.white : colors.ink;
  return <Pressable accessibilityRole="button" onPress={onPress}
    accessibilityLabel={`${name}, ${countLabel}, ${meta}${warning ? `, ${warning}` : ""}${favourite ? ", favourite" : ""}`}
    accessibilityHint="Opens station details"
    style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
    <View style={[styles.badge, { backgroundColor: mode === "bike" ? theme.strong : theme.surface }]}>
      <Txt variant="title" color={badgeText} style={styles.badgeNumber}>{count === null ? "?" : String(count)}</Txt>
      <Txt variant="caption" color={badgeText} style={styles.badgeUnit}>
        {mode === "bike" ? (count === 1 ? "bike" : "bikes") : (count === 1 ? "dock" : "docks")}
      </Txt>
    </View>
    <View style={styles.info}>
      <Txt variant="subtitle" numberOfLines={2}>{name}</Txt>
      <Txt variant="caption" color={colors.grey}>{meta}</Txt>
      {warning && <Txt variant="caption" color={colors.coralDeep}>{warning}</Txt>}
    </View>
    {favourite && <Icon name="heartFill" size={18} color={colors.coralDeep} />}
    <Icon name="chevron" size={18} color={colors.grey} />
  </Pressable>;
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row", alignItems: "center", gap: 14, minHeight: 84,
    paddingVertical: 12, paddingLeft: 12, paddingRight: 16, borderRadius: radius.card, backgroundColor: colors.white,
  },
  pressed: { transform: [{ scale: 0.985 }], opacity: 0.92 },
  badge: { width: 62, height: 62, borderRadius: radius.small, alignItems: "center", justifyContent: "center" },
  badgeNumber: { lineHeight: 28 },
  badgeUnit: { fontSize: 11, lineHeight: 13 },
  info: { flex: 1, gap: 2 },
});
