import { Redirect, router, useFocusEffect } from "expo-router";
import { type ReactElement, useCallback, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { Mascot } from "@/components/flow/artwork";
import { CityBikesCredit } from "@/components/flow/frame";
import { StateMessage } from "@/components/flow/state-message";
import { StationMap } from "@/components/flow/station-map";
import { StationCard } from "@/components/stations/station-card";
import { Button, CircleButton } from "@/components/ui/button";
import { Dock, DOCK_SPACE } from "@/components/ui/dock";
import { Headline, Txt } from "@/components/ui/text";
import { colors, LETTERS, modes, otherMode, radius } from "@/design/flow";
import { bearingDegrees, formatDistance, rankStations } from "@/services/geo";
import { clock, isStale, timeAgo } from "@/services/time";
import { useSession } from "@/state/session";
import { useStations } from "@/state/stations";

const MAX_STATIONS = 5; // Only the 5 closest stations with availability, on the map and in the stack.

// Figma v2 04 / 05 · Nearby (bikes / docks): map card + stacked colour cards + dock.
export default function Nearby() {
  const { mode, setMode, origin } = useSession();
  const { stations, fetchedAt, loading, failed, refresh } = useStations();
  const [pulling, setPulling] = useState(false);

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  const ranked = useMemo(() => origin ? rankStations(stations, mode, origin.coordinates).slice(0, MAX_STATIONS) : [],
    [stations, mode, origin]);
  if (!origin) return <Redirect href="/origin" />;

  const theme = modes[mode];
  const fromLabel = origin.kind === "device" ? "from your location" : `from ${origin.label}`;
  const open = (id: string, letter: string) => router.push({ pathname: "/station/[id]", params: { id, letter } });

  async function pullToRefresh() {
    setPulling(true);
    await refresh(true);
    setPulling(false);
  }

  let empty: ReactElement | null = null;
  if (!stations.length && !failed) {
    empty = <View style={styles.loading}>
      <Mascot pose="running" size={170} />
      <ActivityIndicator color={colors.ink} />
      <Txt color={colors.greyText}>finding {theme.unit} near you…</Txt>
    </View>;
  } else if (!stations.length && failed) {
    // Figma v2 07 variant · Data unavailable.
    empty = <StateMessage pose="shrug" title={["the data is", "taking a nap"]}
      body="We couldn't reach the Velo data. Check your connection, or try again in a moment.">
      <Button icon="refresh" label="try again" busy={loading} onPress={() => void refresh(true)} />
    </StateMessage>;
  } else if (!ranked.length) {
    // Figma v2 07 · Nothing available for this mode.
    empty = <StateMessage pose="pointing" title={[mode === "bike" ? "no bikes" : "no free docks", "right now"]}
      body={`No station near you is reporting ${theme.unit}. Counts change fast, so try again in a minute.`}>
      <Button icon="refresh" label="refresh" busy={loading} onPress={() => void refresh(true)} />
      <Button variant="outline" label={`switch to ${modes[otherMode(mode)].dial}`} onPress={() => setMode(otherMode(mode))} />
    </StateMessage>;
  }

  return <View style={styles.screen}>
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: DOCK_SPACE + 24 }]}
        refreshControl={<RefreshControl refreshing={pulling} onRefresh={() => void pullToRefresh()} tintColor={colors.ink} />}>
        <View style={styles.topRow}>
          <CircleButton icon="back" label="Back to home" onPress={() => router.canGoBack() ? router.back() : router.replace("/")} />
          <CircleButton icon="chevronDown" label={`Distances ${fromLabel}. Change starting point`}
            onPress={() => router.push({ pathname: "/origin", params: { from: "nearby" } })} />
        </View>

        {empty ? <View style={styles.pad}>{empty}</View> : <>
          <View style={styles.pad}>
            <Headline lines={theme.title} />
            <Pressable accessibilityRole="button" accessibilityLabel={`${fromLabel}. Change starting point`}
              onPress={() => router.push({ pathname: "/origin", params: { from: "nearby" } })}>
              <Txt variant="caption" color={colors.greyText} style={styles.caption}>
                {fromLabel} · {fetchedAt ? `updated ${timeAgo(new Date(fetchedAt))}` : "loading live data"}
              </Txt>
            </Pressable>
          </View>

          {failed && <View style={styles.banner} accessibilityRole="alert">
            <Txt variant="caption" color={colors.white} style={styles.bannerText}>
              Couldn’t refresh. Showing data from {fetchedAt ? clock(new Date(fetchedAt)) : "earlier"}, it may have changed.
            </Txt>
            <Pressable accessibilityRole="button" onPress={() => void refresh(true)} hitSlop={8}>
              <Txt variant="label" color={colors.white}>Retry</Txt>
            </Pressable>
          </View>}

          {/* key: a new mode or starting point re-fits the map to the new stations. */}
          <StationMap key={`${mode}-${origin.label}`} origin={origin.coordinates} originIsDevice={origin.kind === "device"}
            height={300} style={styles.map}
            pins={ranked.map((s, i) => ({ id: s.id, coordinates: s.coordinates, letter: LETTERS[i] ?? "", color: theme.ranks[i] ?? colors.white }))}
            onPinPress={id => open(id, LETTERS[ranked.findIndex(s => s.id === id)] ?? "")} />

          <View style={styles.stack}>
            {ranked.map((s, i) => {
              const stale = isStale(s.observedAt);
              return <Animated.View key={s.id} style={{ zIndex: ranked.length - i }}
                entering={FadeInDown.delay(i * 50).duration(280).reduceMotion(ReduceMotion.System)}>
                <StationCard first={i === 0} last={i === ranked.length - 1}
                  letter={LETTERS[i] ?? ""} color={theme.ranks[i] ?? colors.white}
                  name={s.displayName} count={s.count} unit={s.count === 1 ? theme.unitOne : theme.unit}
                  distance={formatDistance(s.distance)} angle={bearingDegrees(origin.coordinates, s.coordinates)}
                  meta={`seen ${timeAgo(s.observedAt)}`}
                  warning={s.count <= 2 ? (mode === "spot" ? "filling up fast" : "only a few left") : stale ? "may have changed" : undefined}
                  onPress={() => open(s.id, LETTERS[i] ?? "")} />
              </Animated.View>;
            })}
          </View>
          <View style={styles.pad}>
            <Txt variant="caption" color={colors.greyText}>
              Distances are straight lines {fromLabel}, not walking routes. Arrows point toward each station.
            </Txt>
          </View>
        </>}
        <CityBikesCredit />
      </ScrollView>
    </SafeAreaView>
    <Dock mode={mode} onModeChange={setMode} />
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { paddingHorizontal: 16, gap: 14, width: "100%", maxWidth: 540, alignSelf: "center" },
  topRow: { flexDirection: "row", justifyContent: "space-between", paddingTop: 8 },
  pad: { paddingHorizontal: 8 },
  caption: { marginTop: 8 },
  map: { borderRadius: radius.card },
  stack: {},
  banner: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14, borderRadius: radius.small, backgroundColor: colors.ink },
  bannerText: { flex: 1 },
  loading: { alignItems: "center", gap: 12, paddingVertical: 48 },
});
