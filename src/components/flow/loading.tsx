import { Image } from "expo-image";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { colors } from "@/design/flow";

// Figma 01 Splash: shown only while fonts and artwork load, never as a forced delay.
export function FlowLoading() {
  return <View style={styles.screen}>
    <Image source={require("@/assets/flow/launch.png")} contentFit="contain"
      style={styles.art} accessible accessibilityLabel="VELO FLOW" />
    <ActivityIndicator size="small" color={colors.grey} accessibilityLabel="Loading VELO FLOW" />
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: colors.cream },
  art: { width: 236, height: 236, maxWidth: "90%" },
});
