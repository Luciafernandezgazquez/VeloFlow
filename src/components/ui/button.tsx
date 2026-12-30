import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { colors, radius } from "@/design/flow";
import { Icon, type IconName } from "./icon";
import { Txt } from "./text";

// Figma v2 "Pill button": Dark = the one main action on a screen, Outline = secondary.
export function Button({ label, onPress, variant = "dark", icon, leading, busy = false, disabled = false, accessibilityHint }: {
  label: string; onPress: () => void; variant?: "dark" | "outline"; icon?: IconName; busy?: boolean; disabled?: boolean;
  /** Custom element before the label, e.g. a brand logo, when a system icon won't do. */
  leading?: ReactNode;
  accessibilityHint?: string;
}) {
  const dark = variant === "dark";
  const foreground = dark ? colors.white : colors.ink;
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityHint={accessibilityHint}
    accessibilityState={{ disabled: disabled || busy, busy }} disabled={disabled || busy} onPress={onPress}
    style={({ pressed }) => [styles.button, dark ? styles.dark : styles.outline, pressed && styles.pressed,
      (disabled || busy) && styles.disabled]}>
    {busy ? <ActivityIndicator color={foreground} /> : <View style={styles.row}>
      {leading}
      {icon && <Icon name={icon} size={18} color={foreground} />}
      <Txt variant="label" color={foreground}>{label}</Txt>
    </View>}
  </Pressable>;
}

// Figma v2 "Circle button": dotted outline, for everything that isn't the main action.
export function CircleButton({ icon, label, onPress, size = 52, color = colors.ink, filled = false, disabled = false }: {
  icon: IconName; label: string; onPress: () => void; size?: number; color?: string; filled?: boolean; disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
    disabled={disabled} onPress={onPress} hitSlop={6}
    style={({ pressed }) => [styles.circle, { width: size, height: size, borderRadius: size / 2 },
      filled && styles.circleFilled, pressed && styles.pressed, disabled && styles.faded]}>
    <Icon name={icon} size={Math.round(size * 0.42)} color={color} />
  </Pressable>;
}

const styles = StyleSheet.create({
  button: { minHeight: 56, borderRadius: radius.pill, paddingHorizontal: 28, justifyContent: "center", alignItems: "center" },
  dark: { backgroundColor: colors.ink },
  outline: { borderWidth: 2, borderColor: colors.ink },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  pressed: { transform: [{ scale: 0.96 }], opacity: 0.9 },
  disabled: { opacity: 0.5 },
  faded: { opacity: 0.3 },
  circle: {
    alignItems: "center", justifyContent: "center", backgroundColor: colors.card,
    borderWidth: 1.5, borderStyle: "dashed", borderColor: "rgba(38,38,38,0.35)",
  },
  circleFilled: { borderStyle: "solid", borderColor: colors.card },
});
