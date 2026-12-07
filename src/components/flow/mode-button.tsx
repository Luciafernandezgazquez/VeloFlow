import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors, fonts, modes, type TravelMode } from "@/design/flow";

const symbols = {
  bike: { ios: "bicycle", android: "directions_bike", web: "directions_bike" },
  spot: { ios: "mappin.circle", android: "location_on", web: "location_on" },
} as const;

export function ModeButton({ mode, onPress }: { mode: TravelMode; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress}
    style={({ pressed }) => [styles.button, { backgroundColor: mode === "bike" ? colors.mint : colors.coral }, pressed && styles.pressed]}>
    <SymbolView name={symbols[mode]} size={23} tintColor={colors.ink} />
    <Text style={styles.label}>{modes[mode].label}</Text>
  </Pressable>;
}

const styles = StyleSheet.create({
  button: { flexGrow: 1, flexBasis: 145, flexDirection: "row", alignItems: "center", justifyContent: "center",
    gap: 8, minHeight: 62, paddingHorizontal: 10, paddingVertical: 12, borderRadius: 32 },
  label: { fontSize: 16, fontWeight: "700", fontFamily: fonts.body, color: colors.ink, flexShrink: 1 },
  pressed: { opacity: 0.78, transform: [{ scale: 0.98 }] },
});
