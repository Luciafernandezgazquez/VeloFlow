import { Redirect, router, useLocalSearchParams } from "expo-router";
import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { FlowFrame } from "@/components/flow/frame";
import { Mascot } from "@/components/flow/artwork";
import { colors, fonts, modes } from "@/design/flow";

export default function Selection() {
  const { mode } = useLocalSearchParams<{ mode: string }>();
  const { width } = useWindowDimensions();
  if (mode !== "bike" && mode !== "spot") return <Redirect href="/" />;
  const choice = modes[mode];
  const back = () => router.canGoBack() ? router.back() : router.replace("/");
  return <FlowFrame back={back}>
    <View style={styles.body}>
      <Text accessibilityRole="header" style={styles.title}>{choice.title}</Text>
      <Text style={styles.description}>{choice.description}</Text>
      <View style={styles.hero}><Mascot pose={choice.pose} size={Math.min(width * 0.78, 295)} /></View>
    </View>
  </FlowFrame>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, paddingVertical: 40 },
  title: { color: colors.coral, fontFamily: fonts.display, fontSize: 58, fontWeight: "900", letterSpacing: -3 },
  description: { marginTop: 6, color: colors.ink, fontFamily: fonts.body, fontSize: 20 },
  hero: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 24 },
});
