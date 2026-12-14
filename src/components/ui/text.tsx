import { StyleSheet, Text, type TextProps, type TextStyle, View } from "react-native";
import { colors, fonts } from "@/design/flow";

// Matches the Figma v2 text styles.
const variants = StyleSheet.create({
  numberXL: { fontFamily: fonts.number, fontSize: 128, lineHeight: 124, letterSpacing: -6 },
  number: { fontFamily: fonts.number, fontSize: 72, lineHeight: 74, letterSpacing: -3 },
  headline: { fontFamily: fonts.display, fontSize: 34, lineHeight: 36, letterSpacing: -0.7 },
  card: { fontFamily: fonts.display, fontSize: 22, lineHeight: 24, letterSpacing: -0.2 },
  badge: { fontFamily: fonts.display, fontSize: 20, lineHeight: 22 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 22 },
  label: { fontFamily: fonts.bodyBold, fontSize: 16, lineHeight: 20 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 17 },
  // v1 names, still used in a few places.
  hero: { fontFamily: fonts.display, fontSize: 40, lineHeight: 44, letterSpacing: -0.8 },
  title: { fontFamily: fonts.display, fontSize: 26, lineHeight: 30, letterSpacing: -0.3 },
  subtitle: { fontFamily: fonts.bodySemiBold, fontSize: 18, lineHeight: 24 },
});

export type TextVariant = keyof typeof variants;

export function Txt({ variant = "body", color = colors.ink, style, ...props }:
  TextProps & { variant?: TextVariant; color?: string; style?: TextStyle | TextStyle[] }) {
  const big = variant === "numberXL" || variant === "number" || variant === "headline";
  return <Text maxFontSizeMultiplier={big ? 1.3 : 2} {...props} style={[variants[variant], { color }, style]} />;
}

/** Two-tone headline: line 1 ink, line 2 grey (or a custom colour on colour blocks). */
export function Headline({ lines, second = colors.greyText, size }: {
  lines: readonly [string, string] | readonly string[]; second?: string; size?: number;
}) {
  const sized = size ? { fontSize: size, lineHeight: size + 2 } : undefined;
  return <View accessible accessibilityRole="header" accessibilityLabel={lines.join(" ")}>
    <Txt variant="headline" style={sized}>{lines[0]}</Txt>
    <Txt variant="headline" color={second} style={sized}>{lines[1]}</Txt>
  </View>;
}
