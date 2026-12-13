import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { Pressable, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { FlowFrame } from "@/components/flow/frame";
import { ModeCard } from "@/components/flow/mode-card";
import { WelcomeMascot } from "@/components/flow/welcome-mascot";
import { Icon } from "@/components/ui/icon";
import { Txt } from "@/components/ui/text";
import { colors, space, type TravelMode } from "@/design/flow";
import { greeting } from "@/services/time";
import { useFavourites } from "@/state/favourites";
import { useSession } from "@/state/session";
import { useStations } from "@/state/stations";

// Figma 02 · Choose mode
export default function Home() {
  const { width } = useWindowDimensions();
  const { setMode, origin } = useSession();
  const { stations, loading, failed, refresh } = useStations();
  const { ids } = useFavourites();

  // Start loading live data while the person decides.
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  const total = (mode: TravelMode) => stations.reduce((sum, s) =>
    sum + (s.open === false ? 0 : (mode === "bike" ? s.free_bikes : s.empty_slots) ?? 0), 0);
  const hint = (mode: TravelMode) => {
    if (stations.length) {
      const n = total(mode).toLocaleString("en");
      return mode === "bike" ? `${n} bikes free in Antwerp now` : `${n} free docks in Antwerp now`;
    }
    if (loading) return "checking live availability…";
    return failed ? "live counts unavailable right now" : "live availability from Velo";
  };

  function choose(mode: TravelMode) {
    setMode(mode);
    router.push(origin ? "/nearby" : "/origin");
  }

  const enter = (i: number) => FadeInDown.delay(80 * i).duration(320).reduceMotion(ReduceMotion.System);

  return <FlowFrame right={<Pressable accessibilityRole="button" onPress={() => router.push("/favourites")}
    accessibilityLabel={`Favourites, ${ids.length} saved`} hitSlop={8} style={styles.favButton}>
    <Icon name={ids.length ? "heartFill" : "heart"} size={22} color={colors.coralDeep} />
    {ids.length > 0 && <Txt variant="label" color={colors.coralDeep}>{String(ids.length)}</Txt>}
  </Pressable>}>
    <View style={styles.body}>
      <View style={styles.intro}>
        <View style={styles.introText}>
          <Txt variant="subtitle" color={colors.grey}>{greeting()}</Txt>
          <Txt variant="hero" accessibilityRole="header" style={styles.question}>what do you need?</Txt>
        </View>
        <WelcomeMascot size={Math.min(width * 0.36, 150)} />
      </View>
      <Animated.View entering={enter(1)}><ModeCard mode="bike" hint={hint("bike")} onPress={() => choose("bike")} /></Animated.View>
      <Animated.View entering={enter(2)}><ModeCard mode="spot" hint={hint("spot")} onPress={() => choose("spot")} /></Animated.View>
      {origin && <Pressable accessibilityRole="button" onPress={() => router.push("/origin")} style={styles.origin}
        accessibilityLabel={`Starting from ${origin.label}. Change starting point`}>
        <Icon name="pin" size={16} color={colors.grey} />
        <Txt variant="caption" color={colors.grey}>from {origin.label} · change</Txt>
      </Pressable>}
    </View>
  </FlowFrame>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, gap: 14, paddingTop: space.small, paddingBottom: space.large },
  intro: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 8 },
  introText: { flex: 1, paddingBottom: 12 },
  question: { marginTop: 2 },
  favButton: { flexDirection: "row", alignItems: "center", gap: 4, minHeight: 48, minWidth: 48, justifyContent: "center" },
  origin: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 44 },
});
