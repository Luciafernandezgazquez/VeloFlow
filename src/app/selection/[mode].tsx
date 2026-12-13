import { Redirect, router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { type ComponentRef, useCallback, useRef } from "react";
import Animated, { Easing, FadeIn, useReducedMotion } from "react-native-reanimated";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { FlowFrame } from "@/components/flow/frame";
import { Mascot } from "@/components/flow/artwork";
import { colors, fonts, modes, type TravelMode } from "@/design/flow";

const splashColors: Record<TravelMode, string> = {
  bike: colors.mint,
  spot: "#E3605C",
};

export default function Selection() {
  const { mode, splash } = useLocalSearchParams<{ mode: string; splash?: string }>();
  if (mode !== "bike" && mode !== "spot") return <Redirect href="/" />;
  return <ModeSelection key={mode} mode={mode} showSplash={splash === "1"} />;
}

function ModeSelection({ mode, showSplash }: { mode: TravelMode; showSplash: boolean }) {
  const { width, height } = useWindowDimensions();
  const reducedMotion = useReducedMotion();
  const choice = modes[mode];
  const back = () => router.canGoBack() ? router.back() : router.replace("/");
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const openingMap = useRef(false);
  useFocusEffect(useCallback(() => {
    openingMap.current = false;
    scroll.current?.scrollTo({ y: 0, animated: false });
    return () => { openingMap.current = true; };
  }, []));
  function openMap() {
    if (openingMap.current) return;
    openingMap.current = true;
    router.push("/nearby-bikes");
  }
  const transition = showSplash && !reducedMotion;
  return <View style={styles.screen}>
    {transition && <View style={[StyleSheet.absoluteFill, { backgroundColor: splashColors[mode], opacity: 0.18 }]} />}
    <Animated.View style={styles.content} entering={transition ? reveal : undefined}>
      <FlowFrame back={back} scrollProps={mode === "bike" ? {
        ref: scroll,
        scrollEventThrottle: 32,
        onScroll: ({ nativeEvent }) => {
          const { contentOffset, layoutMeasurement, contentSize } = nativeEvent;
          if (contentOffset.y >= 28 && contentOffset.y + layoutMeasurement.height >= contentSize.height - 32) openMap();
        },
      } : undefined}>
        <View style={[styles.body, mode === "bike" && { minHeight: height - 60 }]}>
          <Text accessibilityRole="header" style={styles.title}>{choice.title}</Text>
          <Text style={styles.description}>{choice.description}</Text>
          <View style={styles.hero}><Mascot pose={choice.pose} size={Math.min(width * 0.78, 295)} /></View>
          {mode === "bike" && <Pressable accessibilityRole="button" onPress={openMap} style={{ paddingVertical: 12 }}>
            <Text style={{ textAlign: "center", color: colors.ink }}>Scroll down to find bikes ↓</Text>
          </Pressable>}
        </View>
      </FlowFrame>
    </Animated.View>
  </View>;
}

const reveal = FadeIn.duration(200).easing(Easing.inOut(Easing.quad));

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  content: { flex: 1 },
  body: { flexGrow: 1, paddingVertical: 40 },
  title: { color: colors.coral, fontFamily: fonts.display, fontSize: 58, fontWeight: "900", letterSpacing: -3 },
  description: { marginTop: 6, color: colors.ink, fontFamily: fonts.body, fontSize: 20 },
  hero: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 24 },
});
