import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { colors, modes, radius, type TravelMode } from "@/design/flow";
import { Icon, type IconName } from "./icon";
import { Txt } from "./text";

type Variant = TravelMode | "ghost";

// Figma component "Button": Style = Primary Bike | Primary Spot | Ghost.
export function Button({ label, onPress, variant = "bike", icon, busy = false, disabled = false, accessibilityHint }: {
  label: string; onPress: () => void; variant?: Variant; icon?: IconName; busy?: boolean; disabled?: boolean;
  accessibilityHint?: string;
}) {
  const ghost = variant === "ghost";
  const background = ghost ? "transparent" : modes[variant].strong;
  const foreground = ghost ? colors.ink : modes[variant].onStrong;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={accessibilityHint}
    accessibilityState={{ disabled: disabled || busy, busy }} disabled={disabled || busy} onPress={onPress}
    style={({ pressed }) => [styles.button, { backgroundColor: background }, ghost && styles.ghost,
      pressed && styles.pressed, (disabled || busy) && styles.disabled]}>
    {busy ? <ActivityIndicator color={foreground} /> : <View style={styles.row}>
      {icon && <Icon name={icon} size={20} color={foreground} />}
      <Txt variant="label" color={foreground}>{label}</Txt>
    </View>}
  </Pressable>;
}

export function RoundButton({ icon, label, onPress, color = colors.ink }: {
  icon: IconName; label: string; onPress: () => void; color?: string;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={6}
    style={({ pressed }) => [styles.round, pressed && styles.pressed]}>
    <Icon name={icon} size={22} color={color} />
  </Pressable>;
}

const styles = StyleSheet.create({
  button: { minHeight: 56, borderRadius: radius.pill, paddingHorizontal: 28, justifyContent: "center", alignItems: "center" },
  ghost: { borderWidth: 2, borderColor: colors.ink },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  pressed: { transform: [{ scale: 0.97 }], opacity: 0.9 },
  disabled: { opacity: 0.5 },
  round: {
    width: 48, height: 48, borderRadius: radius.pill, backgroundColor: colors.white, alignItems: "center", justifyContent: "center",
    shadowColor: "#3A2A14", shadowOpacity: 0.12, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3,
  },
});
