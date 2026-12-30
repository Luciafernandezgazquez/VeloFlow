import { Image } from "expo-image";
import { type Href, router, usePathname } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { colors } from "@/design/flow";
import { CircleButton } from "./button";
import { NavIcon } from "./nav-icon";

type Panel = "settings" | "calendar";

const CIRCLE = 52;

// Where each panel was opened from, so closing it returns there.
let calendarFrom: string | null = null;
let settingsFrom: string | null = null;

// Figma "navigation" · Top nav: settings · velo wordmark · calendar. The open one turns solid ink.
// `back`: replaces the settings button with a back circle (calendar day screen).
export function TopNav({ back }: { back?: () => void } = {}) {
  const pathname = usePathname();
  const open: Panel | null = pathname === "/settings" ? "settings" : pathname.startsWith("/calendar") ? "calendar" : null;

  function toggle(panel: Panel) {
    if (panel === "settings") {
      // Settings opens over everything; closing it goes back to what was under it.
      if (open === "settings") { if (router.canGoBack()) router.back(); else router.replace("/"); return; }
      settingsFrom = pathname;
      router.push("/settings");
      return;
    }
    // The calendar is a hidden tab: open it as a tab, and closing it returns to the tab you came from.
    if (open === "calendar") { router.navigate((calendarFrom ?? "/") as Href); return; }
    if (open === "settings") {
      router.back();
      if (settingsFrom?.startsWith("/calendar")) return; // the calendar was already under settings
      calendarFrom = settingsFrom;
    } else {
      calendarFrom = pathname;
    }
    router.navigate("/calendar");
  }

  return <View style={styles.row}>
    {back ? <CircleButton icon="back" label="Go back" onPress={back} />
      : <NavCircle panel="settings" label="Settings" open={open === "settings"} onPress={() => toggle("settings")} />}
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
