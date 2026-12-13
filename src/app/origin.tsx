import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeIn, ReduceMotion } from "react-native-reanimated";
import { Mascot } from "@/components/flow/artwork";
import { FlowFrame } from "@/components/flow/frame";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Txt } from "@/components/ui/text";
import { colors, modes, radius, space } from "@/design/flow";
import { PRESETS, type Origin } from "@/services/geo";
import { locateDevice } from "@/services/location";
import { useSession } from "@/state/session";

const notices = {
  denied: "No problem. Pick a starting point below. You can allow location later in Settings.",
  unavailable: "We couldn't find your location just now. Try again, or pick a starting point below.",
  outside: "You seem to be outside Antwerp. Velo only works in the city, so pick a starting point below.",
} as const;

// Figma 03 · Location permission. Explains why before the system prompt, and never dead-ends.
export default function OriginScreen() {
  const { width } = useWindowDimensions();
  const { mode, setOrigin } = useSession();
  // Opened from Nearby ("change") → go back to it. Opened from Home → continue to Nearby.
  const { from } = useLocalSearchParams<{ from?: string }>();
  const [locating, setLocating] = useState(false);
  const [notice, setNotice] = useState<keyof typeof notices | null>(null);
  const [showPresets, setShowPresets] = useState(false);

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
    setShowPresets(true);
  }

  return <FlowFrame back={() => router.canGoBack() ? router.back() : router.replace("/")}>
    <View style={styles.body}>
      <View style={styles.art}><Mascot pose="map" size={Math.min(width * 0.7, 280)} /></View>
      <View style={styles.text}>
        <Txt variant="hero" accessibilityRole="header">where are you?</Txt>
        <Txt color={colors.grey}>
          We use your location only to find the {modes[mode].unit} closest to you. Nothing else, never in the background.
        </Txt>
      </View>
      {notice && <View style={styles.notice} accessibilityRole="alert">
        <Txt variant="caption" color={colors.ink}>{notices[notice]}</Txt>
        {notice === "denied" && <Pressable accessibilityRole="link" onPress={() => void Linking.openSettings()} hitSlop={8}>
          <Txt variant="caption" color={colors.coralDeep}>Open Settings</Txt>
        </Pressable>}
      </View>}
      <View style={styles.actions}>
        <Button variant={mode} icon="location" label={notice === "unavailable" ? "Try my location again" : "Use my location"}
          busy={locating} onPress={() => void locate()} />
        {!showPresets && <Button variant="ghost" label="I'll pick a place" onPress={() => setShowPresets(true)} />}
      </View>
      {showPresets && <Animated.View style={styles.presets} entering={FadeIn.duration(200).reduceMotion(ReduceMotion.System)}>
        <Txt variant="caption" color={colors.grey}>START FROM</Txt>
        {PRESETS.map(preset => <Pressable key={preset.label} accessibilityRole="button"
          accessibilityLabel={`Start from ${preset.label}`} onPress={() => go(preset)}
          style={({ pressed }) => [styles.preset, pressed && styles.pressed]}>
          <Icon name="pin" size={18} color={modes[mode].strong} />
          <Txt variant="subtitle" style={styles.presetLabel}>{preset.label}</Txt>
          <Icon name="chevron" size={16} color={colors.grey} />
        </Pressable>)}
      </Animated.View>}
    </View>
  </FlowFrame>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, gap: 20, paddingBottom: space.large },
  art: { alignItems: "center", paddingTop: space.small },
  text: { gap: 8 },
  notice: { gap: 6, padding: 16, borderRadius: radius.card, backgroundColor: colors.white, borderLeftWidth: 4, borderLeftColor: colors.coral },
  actions: { gap: 12 },
  presets: { gap: 8 },
  preset: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 56, paddingHorizontal: 16,
    borderRadius: radius.card, backgroundColor: colors.white },
  presetLabel: { flex: 1 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.985 }] },
});
