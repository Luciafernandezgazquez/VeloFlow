import { Redirect, router, useFocusEffect } from "expo-router";
import { type ReactElement, useCallback, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Mascot } from "@/components/flow/artwork";
import { CityBikesCredit } from "@/components/flow/frame";
import { StateMessage } from "@/components/flow/state-message";
import { StationMap } from "@/components/flow/station-map";
import { ModeToggle } from "@/components/stations/mode-toggle";
import { StationRow } from "@/components/stations/station-row";
import { Button, RoundButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Txt } from "@/components/ui/text";
import { colors, modes, otherMode, radius, space } from "@/design/flow";
import { formatDistance, rankStations, type RankedStation } from "@/services/geo";
import { clock, isStale, timeAgo } from "@/services/time";
import { useFavourites } from "@/state/favourites";
import { useSession } from "@/state/session";
import { useStations } from "@/state/stations";

const PAGE = 10; // PLAN §6.2: nearest 10 first, then "Show more" — no radius that could hide every result.
const SHEET_OVERLAP = 32;

// Figma 04 / 05 · Nearby stations (bike / spot). The list is the main task; the map is a glance.
export default function Nearby() {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { mode, setMode, origin } = useSession();
  const { stations, fetchedAt, loading, failed, refresh } = useStations();
  const { isFavourite } = useFavourites();
  const [limit, setLimit] = useState(PAGE);
  const [pulling, setPulling] = useState(false);

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  const ranked = useMemo(() => origin ? rankStations(stations, mode, origin.coordinates) : [], [stations, mode, origin]);
  if (!origin) return <Redirect href="/origin" />;

  const theme = modes[mode];
  const visible = ranked.slice(0, limit);
  const mapHeight = Math.max(300, Math.round(height * 0.44));
  const fromLabel = origin.kind === "device" ? "from you" : `from ${origin.label}`;

  async function pullToRefresh() {
    setPulling(true);
    await refresh(true);
    setPulling(false);
  }

  function switchMode() {
    setLimit(PAGE);
    setMode(otherMode(mode));
  }

  const header = <View>
    <StationMap mode={mode} origin={origin.coordinates} originIsDevice={origin.kind === "device"}
      pins={visible.slice(0, 6).map(s => ({ id: s.id, coordinates: s.coordinates, count: s.count }))}
      height={mapHeight} insetTop={insets.top + 64} insetBottom={SHEET_OVERLAP}
      onPinPress={id => router.push({ pathname: "/station/[id]", params: { id } })} />
    <View style={styles.sheetTop}>
      <View style={styles.handle} />
      <Txt variant="title" accessibilityRole="header">{theme.listTitle}</Txt>
      <View style={styles.subRow}>
        <Txt variant="caption" color={colors.grey}>
          {theme.sortCaption} · {fetchedAt ? `updated ${timeAgo(new Date(fetchedAt))}` : failed ? "live data unavailable" : "loading live data"}
        </Txt>
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Distances ${fromLabel}. Change starting point`}
        onPress={() => router.push({ pathname: "/origin", params: { from: "nearby" } })} style={styles.originChip} hitSlop={6}>
        <Icon name={origin.kind === "device" ? "location" : "pin"} size={14} color={theme.strong} />
        <Txt variant="caption" color={colors.ink}>{origin.kind === "device" ? "your location" : origin.label}</Txt>
        <Txt variant="caption" color={mode === "bike" ? colors.coralDeep : colors.mintDeep}>change</Txt>
      </Pressable>
      {failed && stations.length > 0 && <View style={styles.banner} accessibilityRole="alert">
        <Txt variant="caption" color={colors.white} style={styles.bannerText}>
          Couldn’t refresh. Showing data from {fetchedAt ? clock(new Date(fetchedAt)) : "earlier"}, it may have changed.
        </Txt>
        <Pressable accessibilityRole="button" onPress={() => void refresh(true)} hitSlop={8}>
          <Txt variant="label" color={colors.white}>Retry</Txt>
        </Pressable>
      </View>}
    </View>
  </View>;

  let empty: ReactElement | null = null;
  if (!stations.length && (loading || !fetchedAt) && !failed) {
    empty = <View style={styles.loading}>
      <Mascot pose="running" size={170} />
      <ActivityIndicator color={theme.strong} />
      <Txt color={colors.grey}>finding {theme.unit} near you…</Txt>
    </View>;
  } else if (!stations.length && failed) {
    // Figma 08 · Data unavailable (no previous data to fall back on).
    empty = <StateMessage pose="shrug" title="the station data is taking a nap"
      body="We couldn't reach the Velo data. Check your connection, or try again in a moment.">
      <Button variant="ghost" icon="refresh" label="Try again" busy={loading} onPress={() => void refresh(true)} />
    </StateMessage>;
  } else if (!ranked.length) {
    // Figma 07 · No station available for this mode.
    empty = <StateMessage pose="pointing" title={theme.emptyTitle}
      body={`No Antwerp station is reporting ${theme.unit} at the moment. Counts change quickly, so try again in a minute.`}>
      <Button variant={mode} icon="refresh" label="Refresh" busy={loading} onPress={() => void refresh(true)} />
      <Button variant="ghost" icon={otherMode(mode)} label={`Switch to ${otherMode(mode)} mode`} onPress={switchMode} />
    </StateMessage>;
  }

  const footer = <View style={styles.footer}>
    {ranked.length > limit && <Button variant="ghost" label={`Show ${Math.min(PAGE, ranked.length - limit)} more`}
      onPress={() => setLimit(limit + PAGE)} />}
    {ranked.length > 0 && <Txt variant="caption" color={colors.grey}>
      Distances are approximate straight lines {fromLabel}, not walking routes.
    </Txt>}
    <CityBikesCredit />
  </View>;

  return <View style={styles.screen}>
    <FlatList<RankedStation>
      data={empty ? [] : visible}
      keyExtractor={item => item.id}
      ListHeaderComponent={header}
      ListEmptyComponent={empty ? <View style={styles.pad}>{empty}</View> : undefined}
      ListFooterComponent={footer}
      contentContainerStyle={{ paddingBottom: insets.bottom + space.medium }}
      refreshControl={<RefreshControl refreshing={pulling} onRefresh={() => void pullToRefresh()}
        tintColor={theme.strong} colors={[theme.strong]} progressViewOffset={insets.top + 60} />}
      renderItem={({ item, index }) => {
        const stale = isStale(item.observedAt);
        return <Animated.View style={styles.item}
          entering={FadeInDown.delay(Math.min(index, 8) * 40).duration(260).reduceMotion(ReduceMotion.System)}>
          <StationRow mode={mode} count={item.count} name={item.displayName} favourite={isFavourite(item.id)}
            meta={`${formatDistance(item.distance)} · seen ${timeAgo(item.observedAt)}`}
            warning={item.count <= 2 ? (mode === "spot" ? "filling up fast" : "only a few left") :
              stale ? "may have changed" : undefined}
            onPress={() => router.push({ pathname: "/station/[id]", params: { id: item.id } })} />
        </Animated.View>;
      }}
    />
    {/* Floating controls stay reachable while the list scrolls. */}
    <View style={[styles.controls, { top: insets.top + 8 }]} pointerEvents="box-none">
      <RoundButton icon="back" label="Back to home" onPress={() => router.canGoBack() ? router.back() : router.replace("/")} />
      <ModeToggle mode={mode} onChange={next => { setLimit(PAGE); setMode(next); }} />
    </View>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  controls: { position: "absolute", left: 16, right: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  sheetTop: {
    marginTop: -SHEET_OVERLAP, paddingTop: 12, paddingHorizontal: 20, paddingBottom: 12, gap: 4,
    backgroundColor: colors.cream, borderTopLeftRadius: radius.large, borderTopRightRadius: radius.large,
  },
  handle: { alignSelf: "center", width: 40, height: 5, borderRadius: 3, backgroundColor: colors.grey, opacity: 0.3, marginBottom: 8 },
  subRow: { flexDirection: "row", alignItems: "center" },
  originChip: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", marginTop: 8,
    paddingHorizontal: 12, minHeight: 36, borderRadius: radius.pill, backgroundColor: colors.white },
  banner: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 10, padding: 12,
    borderRadius: radius.small, backgroundColor: colors.coralDeep },
  bannerText: { flex: 1 },
  item: { paddingHorizontal: 16, paddingBottom: 10 },
  pad: { paddingHorizontal: 24 },
  loading: { alignItems: "center", gap: 12, paddingVertical: 32 },
  footer: { paddingHorizontal: 24, paddingTop: 8, gap: 12 },
});
