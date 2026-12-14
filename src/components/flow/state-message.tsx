import { type ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { Headline, Txt } from "@/components/ui/text";
import { colors } from "@/design/flow";
import { Mascot, type Pose } from "./artwork";

// Figma v2 07: a mascot moment that turns a dead end into one clear next step.
export function StateMessage({ pose, title, body, children }: {
  pose: Pose; title: readonly [string, string]; body?: string; children?: ReactNode;
}) {
  const { width } = useWindowDimensions();
  return <Animated.View style={styles.wrap} entering={FadeInDown.duration(260).reduceMotion(ReduceMotion.System)}>
    <Headline lines={title} />
    <View style={styles.art}><Mascot pose={pose} size={Math.min(width * 0.8, 320)} /></View>
    {body && <Txt color={colors.greyText}>{body}</Txt>}
    {children && <View style={styles.actions}>{children}</View>}
  </Animated.View>;
}

const styles = StyleSheet.create({
  wrap: { gap: 16, paddingHorizontal: 8, paddingVertical: 8 },
  art: { alignItems: "center", paddingVertical: 8 },
  actions: { gap: 10, paddingTop: 8 },
});
