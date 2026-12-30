import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { ModeCard } from "@/components/flow/mode-card";
import { WelcomeMascot } from "@/components/flow/welcome-mascot";
import { navReservedHeight } from "@/components/ui/bottom-nav";
import { Headline, Txt } from "@/components/ui/text";
import { TopNav } from "@/components/ui/top-nav";
import { colors, type TravelMode } from "@/design/flow";
import { greeting } from "@/services/time";
import { useRides } from "@/state/rides";
import { useSession } from "@/state/session";
import { useStations } from "@/state/stations";

/** Below this window height (iPhone SE 667, mini 812 is fine) the intro shrinks so the cards keep room. */
const SHORT_SCREEN = 750;
/** Gap between the spot card and the bottom nav. */
const NAV_GAP = 12;

// Figma v2 02 · Choose mode. Never scrolls: the two cards share whatever height is left.
export default function Home() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const riding = !!useRides().active;
  const short = height < SHORT_SCREEN;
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

  // No starting point yet: pick one first (origin opens over the tabs), then continue to Nearby
  // from here, so Nearby opens inside the home tab.
  const nearbyNext = useRef(false);
  useFocusEffect(useCallback(() => {
    if (!nearbyNext.current) return;
    nearbyNext.current = false;
    if (origin) router.push("/nearby");
  }, [origin]));

  function choose(mode: TravelMode) {
    setMode(mode);
    if (origin) { router.push("/nearby"); return; }
    nearbyNext.current = true;
    router.push("/origin");
  }

  return <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
    <View style={[styles.page, { paddingBottom: navReservedHeight(insets.bottom, riding) + NAV_GAP }]}>
      <TopNav />
      <View style={[styles.intro, short && styles.introShort]}>
        <View style={styles.introText}>
          <Txt variant="caption" color={colors.greyText} numberOfLines={1} adjustsFontSizeToFit>{greeting()}</Txt>
          <Headline lines={["what do you", "need?"]} size={short ? 30 : undefined} />
        </View>
        <WelcomeMascot size={Math.min(width * (short ? 0.28 : 0.36), short ? 104 : 140)} />
      </View>
      <View style={styles.cards}>
        <View style={styles.card}>
          <ModeCard mode="bike" total={total("bike")} hint={hint("bike")} compact={short} onPress={() => choose("bike")} />
        </View>
        <View style={styles.card}>
          <ModeCard mode="spot" total={total("spot")} hint={hint("spot")} compact={short} onPress={() => choose("spot")} />
        </View>
      </View>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  page: { flex: 1, width: "100%", maxWidth: 540, alignSelf: "center", paddingHorizontal: 16 },
  intro: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: 8, paddingBottom: 12 },
  introShort: { paddingBottom: 8 },
  introText: { flex: 1, paddingBottom: 14, gap: 4 },
  // The cards split the remaining height; they shrink, the nav space never does.
  cards: { flex: 1, minHeight: 0, gap: 12 },
  card: { flex: 1, minHeight: 0 },
});
