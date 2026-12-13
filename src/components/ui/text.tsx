import { StyleSheet, Text, type TextProps, type TextStyle } from "react-native";
import { colors, fonts } from "@/design/flow";

// Matches the Figma text styles. Display styles use Bricolage Grotesque, text styles Hanken Grotesk.
const variants = StyleSheet.create({
  number: { fontFamily: fonts.display, fontSize: 88, lineHeight: 92, letterSpacing: -2.5 },
  hero: { fontFamily: fonts.display, fontSize: 40, lineHeight: 44, letterSpacing: -0.8 },
  title: { fontFamily: fonts.display, fontSize: 26, lineHeight: 30, letterSpacing: -0.3 },
  subtitle: { fontFamily: fonts.bodySemiBold, fontSize: 18, lineHeight: 24 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: fonts.bodyBold, fontSize: 17, lineHeight: 22 },
  caption: { fontFamily: fonts.bodyMedium, fontSize: 13, lineHeight: 18 },
});

export type TextVariant = keyof typeof variants;

export function Txt({ variant = "body", color = colors.ink, style, ...props }:
  TextProps & { variant?: TextVariant; color?: string; style?: TextStyle | TextStyle[] }) {
  return <Text maxFontSizeMultiplier={variant === "number" || variant === "hero" ? 1.4 : 2}
    {...props} style={[variants[variant], { color }, style]} />;
}
