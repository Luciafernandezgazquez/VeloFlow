import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import { Mascot } from "@/components/flow/artwork";
import { FlowFrame } from "@/components/flow/frame";
import { Button } from "@/components/ui/button";
import { LetterBadge } from "@/components/ui/shapes";
import { Headline, Txt } from "@/components/ui/text";
import { colors, modes, radius } from "@/design/flow";
import { PRESETS, type Origin } from "@/services/geo";
import { locateDevice } from "@/services/location";
import { useSession } from "@/state/session";

const notices = {
  denied: "No problem. Pick a starting point below. You can allow location later in Settings.",
  unavailable: "We couldn't find your location just now. Try again, or pick a starting point below.",
  outside: "You seem to be outside Antwerp. Velo only works in the city, so pick a starting point below.",
} as const;

const presetColors = [colors.coral, colors.mint, colors.lilac, colors.yellow, colors.sand, colors.white];
const shortNames = ["Centraal", "Groenplaats", "Meir", "Stadscampus", "Het Zuid", "Eilandje"];
const letters = ["C", "G", "M", "S", "Z", "E"];

// Figma v2 03 · Where are you. Explains why before the system prompt, and never dead-ends.
export default function OriginScreen() {
  const { width } = useWindowDimensions();
  const { mode, setOrigin } = useSession();
  // Opened from Nearby or the dock → go back. Opened from Home → continue to Nearby.
  const { from } = useLocalSearchParams<{ from?: string }>();
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState<keyof typeof notices | null>(null);

  function go(origin: Origin) {
    setOrigin(origin);
    if (from === "nearby" && router.canGoBack()) router.back();
    else router.replace("/nearby");
  }

  async function locate() {
    setLocating(true);
    setNotice(null);
    const result = await locateDevice();
    setLocating(false);
    if (result.status === "ok") { go(result.origin); return; }
    setNotice(result.status);
  }

  const dot = Math.min(100, Math.floor((width - 32 - 16 - 2 * 20) / 3));

  return <FlowFrame back={() => router.canGoBack() ? router.back() : router.replace("/")}>
    <View style={styles.body}>
      <View style={styles.intro}>
        <View style={styles.introText}><Headline lines={["where", "are you?"]} /></View>
        <Mascot pose="map" size={Math.min(width * 0.44, 180)} />
      </View>
      <Txt color={colors.greyText}>
        We only use your location to find the {modes[mode].unit} closest to you. Never in the background.
      </Txt>
      {notice && <View style={styles.notice} accessibilityRole="alert">
        <Txt variant="caption">{notices[notice]}</Txt>
        {notice === "denied" && <Pressable accessibilityRole="link" onPress={() => void Linking.openSettings()} hitSlop={8}>
          <Txt variant="label" color={colors.coralDeep}>Open Settings</Txt>
        </Pressable>}
      </View>}
      <Txt variant="caption" color={colors.greyText}>or start from</Txt>
      <View style={styles.grid}>
        {PRESETS.map((preset, i) => <Pressable key={preset.label} accessibilityRole="button"
          accessibilityLabel={`Start from ${preset.label}`} onPress={() => go(preset)}
          style={({ pressed }) => [styles.preset, { width: dot }, pressed && styles.pressed]}>
          <View style={presetColors[i] === colors.white ? styles.whiteRing : undefined}>
            <LetterBadge letter={letters[i] ?? preset.label[0]} size={dot} fill={presetColors[i]} />
          </View>
          <Txt variant="caption" numberOfLines={1}>{shortNames[i] ?? preset.label}</Txt>
        </Pressable>)}
      </View>
      <View style={styles.actions}>
        <Button icon="location" label={notice === "unavailable" ? "try my location again" : "use my location"}
          busy={locating} onPress={() => void locate()} />
        <Txt variant="caption" color={colors.greyText} style={styles.center}>you can change it any time</Txt>
      </View>
    </View>
  </FlowFrame>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, gap: 16, paddingHorizontal: 8, paddingBottom: 16 },
  intro: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  introText: { flex: 1 },
  notice: { gap: 6, padding: 16, borderRadius: radius.small, backgroundColor: colors.card, borderLeftWidth: 4, borderLeftColor: colors.coral },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 16 },
  preset: { alignItems: "center", gap: 8 },
  whiteRing: { borderRadius: 999, borderWidth: 1, borderColor: colors.line },
  pressed: { opacity: 0.85, transform: [{ scale: 0.96 }] },
  actions: { gap: 10, paddingTop: 8 },
  center: { textAlign: "center" },
});
