import { Image } from "expo-image";
import { router, usePathname } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { colors } from "@/design/flow";
import { NavIcon } from "./nav-icon";

type Panel = "settings" | "calendar";

const CIRCLE = 52;

// Figma "navigation" · Top nav: settings · velo wordmark · calendar. The open one turns solid ink.
export function TopNav() {
  const pathname = usePathname();
  const open: Panel | null = pathname === "/settings" ? "settings" : pathname === "/calendar" ? "calendar" : null;

  function toggle(panel: Panel) {
    if (open === panel) { if (router.canGoBack()) router.back(); else router.replace("/"); return; }
    // Switching between the two panels swaps them instead of stacking.
    if (open) router.replace(`/${panel}`);
    else router.push(`/${panel}`);
  }

  return <View style={styles.row}>
    <NavCircle panel="settings" label="Settings" open={open === "settings"} onPress={() => toggle("settings")} />
    <Image source={require("@/assets/flow/wordmark.svg")} style={styles.wordmark} contentFit="contain"
      accessible accessibilityRole="header" accessibilityLabel="velo" />
    <NavCircle panel="calendar" label="Calendar" open={open === "calendar"} onPress={() => toggle("calendar")} />
  </View>;
}

function NavCircle({ panel, label, open, onPress }: { panel: Panel; label: string; open: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ expanded: open }}
    accessibilityHint={open ? `Closes ${label.toLowerCase()}` : undefined} onPress={onPress} hitSlop={6}
    style={({ pressed }) => [styles.circle, open && styles.solid, pressed && styles.pressed]}>
    <NavIcon name={panel} size={22} tone={open ? "white" : "ink"} />
  </Pressable>;
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingTop: 8, paddingBottom: 16 },
  wordmark: { width: 73, height: 31 },
  // Same dotted circle as CircleButton.
  circle: {
    width: CIRCLE, height: CIRCLE, borderRadius: CIRCLE / 2, alignItems: "center", justifyContent: "center",
    backgroundColor: colors.card, borderWidth: 1.5, borderStyle: "dashed", borderColor: "rgba(38,38,38,0.35)",
  },
  solid: { backgroundColor: colors.ink, borderStyle: "solid", borderColor: colors.ink },
  pressed: { transform: [{ scale: 0.94 }] },
});
