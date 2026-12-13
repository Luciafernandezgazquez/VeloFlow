import { type ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { Txt } from "@/components/ui/text";
import { colors } from "@/design/flow";
import { Mascot, type Pose } from "./artwork";

// Figma 07 / 08: a mascot moment that turns a dead end into one clear next step.
export function StateMessage({ pose, title, body, children }: {
  pose: Pose; title: string; body?: string; children?: ReactNode;
}) {
  const { width } = useWindowDimensions();
  return <Animated.View style={styles.wrap} entering={FadeInDown.duration(260).reduceMotion(ReduceMotion.System)}>
    <View style={styles.art}><Mascot pose={pose} size={Math.min(width * 0.62, 240)} /></View>
    <Txt variant="hero" accessibilityRole="header">{title}</Txt>
    {body && <Txt color={colors.grey}>{body}</Txt>}
    {children && <View style={styles.actions}>{children}</View>}
  </Animated.View>;
}

const styles = StyleSheet.create({
  wrap: { gap: 12, paddingVertical: 24 },
  art: { alignItems: "center", paddingBottom: 12 },
  actions: { gap: 10, paddingTop: 12 },
});
