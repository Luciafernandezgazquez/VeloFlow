import { Image } from "expo-image";
import { StyleSheet, View } from "react-native";
import { Txt } from "./text";

const arrowSource = require("@/assets/flow/arrow.svg");

/** Heavy black arrow. `angle`: 0 = east (→), 90 = south (↓), clockwise — e.g. from `bearingDegrees`. */
export function Arrow({ size = 48, angle = 0 }: { size?: number; angle?: number }) {
  return <Image source={arrowSource} accessible={false} contentFit="contain"
    style={{ width: size, height: size, transform: [{ rotate: `${Math.round(angle)}deg` }] }} />;
}

/** Arrow inside a dotted circle, as on the station cards. */
export function ArrowCircle({ angle, size = 40 }: { angle: number; size?: number }) {
  return <View style={[styles.dotted, { width: size, height: size, borderRadius: size / 2 }]}>
    <Arrow size={size * 0.55} angle={angle} />
  </View>;
}

/** Letter in a dotted circle (card rank) or in a filled colour dot (map pins, presets). */
export function LetterBadge({ letter, size = 40, fill }: { letter: string; size?: number; fill?: string }) {
  return <View style={[fill ? { backgroundColor: fill } : styles.dotted,
    { width: size, height: size, borderRadius: size / 2 }, styles.center]}>
    <Txt variant="badge" style={{ fontSize: size * 0.46, lineHeight: size * 0.5 }}>{letter}</Txt>
  </View>;
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  dotted: {
    alignItems: "center", justifyContent: "center",
    borderWidth: 1.5, borderStyle: "dashed", borderColor: "rgba(38,38,38,0.4)",
  },
});

