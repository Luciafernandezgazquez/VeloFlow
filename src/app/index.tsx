import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { FlowFrame } from "@/components/flow/frame";
import { ModeCard } from "@/components/flow/mode-card";
import { WelcomeMascot } from "@/components/flow/welcome-mascot";
import { Dock } from "@/components/ui/dock";
import { Headline, Txt } from "@/components/ui/text";
import { colors, type TravelMode } from "@/design/flow";
import { greeting } from "@/services/time";
import { useSession } from "@/state/session";
import { useStations } from "@/state/stations";

// Figma v2 02 · Choose mode
export default function Home() {
  const { width } = useWindowDimensions();
  const { setMode, origin } = useSession();
  const { stations, loading, failed, refresh } = useStations();

  // Start loading live data while the person decides.
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  const total = (mode: TravelMode) => stations.length ? stations.reduce((sum, s) =>
    sum + (s.open === false ? 0 : (mode === "bike" ? s.free_bikes : s.empty_slots) ?? 0), 0) : null;
  const hint = (mode: TravelMode) => {
    const n = total(mode);
    if (n !== null) return mode === "bike" ? `${n.toLocaleString("en")} bikes free in Antwerp now` : `${n.toLocaleString("en")} free docks in Antwerp now`;
    if (loading) return "checking live availability…";
    return failed ? "live counts unavailable right now" : "live availability from Velo";
  };

  function choose(mode: TravelMode) {
    setMode(mode);
    router.push(origin ? "/nearby" : "/origin");
  }

  const enter = (i: number) => FadeInDown.delay(80 * i).duration(320).reduceMotion(ReduceMotion.System);

  return <View style={styles.screen}>
    <FlowFrame withDock>
      <View style={styles.body}>
        <View style={styles.intro}>
          <View style={styles.introText}>
            <Txt variant="caption" color={colors.greyText}>{greeting()}</Txt>
            <Headline lines={["what do you", "need?"]} />
          </View>
          <WelcomeMascot size={Math.min(width * 0.36, 140)} />
        </View>
        <Animated.View entering={enter(1)}>
          <ModeCard mode="bike" total={total("bike")} hint={hint("bike")} onPress={() => choose("bike")} />
        </Animated.View>
        <Animated.View entering={enter(2)}>
          <ModeCard mode="spot" total={total("spot")} hint={hint("spot")} onPress={() => choose("spot")} />
        </Animated.View>
      </View>
    </FlowFrame>
    <Dock label={origin ? origin.label.toLowerCase() : "antwerp"} />
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { flexGrow: 1, gap: 12, paddingTop: 12, paddingBottom: 8 },
  intro: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: 8 },
  introText: { flex: 1, paddingBottom: 14, gap: 4 },
});
