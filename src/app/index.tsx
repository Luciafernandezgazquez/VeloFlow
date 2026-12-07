import { router } from "expo-router";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { FlowFrame } from "@/components/flow/frame";
import { ModeButton } from "@/components/flow/mode-button";
import { WelcomeMascot } from "@/components/flow/welcome-mascot";
import { colors, fonts, space, type TravelMode } from "@/design/flow";

function choose(mode: TravelMode) {
  router.push({ pathname: "/selection/[mode]", params: { mode, splash: "1" } });
}

export default function Welcome() {
  const { width, height } = useWindowDimensions();
  const compact = height < 720;
  const mascotSize = Math.min(width * 0.78, compact ? 225 : 295);
  return <FlowFrame>
    <View style={styles.body}>
      <View style={styles.intro}>
        <Text accessibilityRole="header" style={[styles.greeting, { fontSize: compact ? 78 : 96 }]}>hello!</Text>
        <Text style={styles.question}>Picking up a bike or returning one?</Text>
      </View>
      <View style={styles.hero}><WelcomeMascot size={mascotSize} /></View>
      <View style={styles.choices}>
        <ModeButton mode="bike" onPress={() => choose("bike")} />
        <ModeButton mode="spot" onPress={() => choose("spot")} />
      </View>
    </View>
  </FlowFrame>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, width: "100%", paddingVertical: space.large },
  intro: { paddingTop: space.small },
  greeting: { fontFamily: fonts.display, fontWeight: "900", letterSpacing: -6, color: colors.coral, includeFontPadding: false },
  question: { fontFamily: fonts.body, fontSize: 20, color: colors.ink, marginTop: 2 },
  hero: { flexGrow: 1, justifyContent: "center", alignItems: "center", paddingVertical: 18 },
  choices: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
});
