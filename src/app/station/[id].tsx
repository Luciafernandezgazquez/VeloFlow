import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, View } from "react-native";
import Animated, { FadeInDown, ReduceMotion, ZoomIn } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { CityBikesCredit } from "@/components/flow/frame";
import { StateMessage } from "@/components/flow/state-message";
import { StationMap } from "@/components/flow/station-map";
import { AvailabilityDots } from "@/components/stations/availability";
import { Button, RoundButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Txt } from "@/components/ui/text";
import { colors, modes, otherMode, radius, space, type TravelMode } from "@/design/flow";
import { openDirections } from "@/services/directions";
import { distanceMetres, formatDistance } from "@/services/geo";
import { countFor, type Station } from "@/services/stations";
import { isStale, timeAgo } from "@/services/time";
import { useFavourites } from "@/state/favourites";
import { useSession } from "@/state/session";
import { useStations } from "@/state/stations";

const MAP_HEIGHT = 280;

// Figma 06 · Station detail: confirm the choice, then go.
export default function StationDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { byId, stations, loading, failed, refresh } = useStations();
  const { isFavourite, toggle, remove } = useFavourites();
  const station = id ? byId(id) : undefined;
  const back = () => router.canGoBack() ? router.back() : router.replace("/");

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  if (!station) {
    return <SafeAreaView style={styles.screen}>
      <View style={styles.simpleHeader}><RoundButton icon="back" label="Go back" onPress={back} /></View>
      <ScrollView contentContainerStyle={styles.pad}>
        {!stations.length && loading ? <View style={styles.center}><ActivityIndicator color={colors.coralDeep} /></View>
          : !stations.length && failed ? <StateMessage pose="shrug" title="the station data is taking a nap"
            body="We couldn't reach the Velo data. Check your connection, or try again in a moment.">
            <Button variant="ghost" icon="refresh" label="Try again" busy={loading} onPress={() => void refresh(true)} />
          </StateMessage>
          : <StateMessage pose="shrug" title="station unavailable"
            body="This station isn't in the Velo data any more. It may be closed or renamed.">
            {id && isFavourite(id) && <Button variant="ghost" icon="heartFill" label="Remove from favourites"
              onPress={() => { remove(id); back(); }} />}
            <Button variant="ghost" label="Go back" onPress={back} />
          </StateMessage>}
      </ScrollView>
    </SafeAreaView>;
  }

  return <StationView station={station} favourite={isFavourite(station.id)} onToggleFavourite={() => toggle(station.id)}
    onBack={back} />;
}

function StationView({ station, favourite, onToggleFavourite, onBack }: {
  station: Station; favourite: boolean; onToggleFavourite: () => void; onBack: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { mode, origin } = useSession();
  const [directionsFailed, setDirectionsFailed] = useState(false);
  const theme = modes[mode];
  const primary = countFor(station, mode);
  const secondaryMode = otherMode(mode);
  const secondary = countFor(station, secondaryMode);
  const stale = isStale(station.observedAt);
  const distance = origin && station.coordinates ? distanceMetres(origin.coordinates, station.coordinates) : null;

  async function directions() {
    if (!station.coordinates) return;
    setDirectionsFailed(!(await openDirections(station.coordinates, station.displayName)));
  }

  const unitFor = (m: TravelMode, n: number | null) => n === 1 ? modes[m].unitOne : modes[m].unit;

  return <View style={styles.screen}>
    <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + space.large }}>
      {station.coordinates ? <StationMap mode={mode} origin={origin?.coordinates ?? station.coordinates}
        originIsDevice={origin?.kind === "device"} height={MAP_HEIGHT} insetTop={insets.top + 56}
        pins={[{ id: station.id, coordinates: station.coordinates, count: primary ?? 0 }]} />
        : <View style={{ height: insets.top + 72 }} />}

      <View style={styles.content}>
        <Animated.View entering={FadeInDown.duration(260).reduceMotion(ReduceMotion.System)} style={styles.title}>
          <Txt variant="hero" accessibilityRole="header">{station.displayName.toLowerCase()}</Txt>
          <Txt color={colors.grey}>
            {[station.number && `Station ${station.number}`, station.address].filter(Boolean).join(" · ") || "Velo station"}
          </Txt>
          {distance !== null && origin && <Txt variant="caption" color={colors.grey}>
            {formatDistance(distance)} {origin.kind === "device" ? "from you" : `from ${origin.label}`} (straight line)
          </Txt>}
        </Animated.View>

        {station.open === false && <View style={styles.closed} accessibilityRole="alert">
          <Txt variant="label" color={colors.white}>This station is reporting as closed right now.</Txt>
        </View>}

        <View style={styles.counts}>
          {/* The count for the chosen mode is the hero. */}
          <Animated.View entering={ZoomIn.springify().damping(14).reduceMotion(ReduceMotion.System)}
            style={[styles.heroCount, { backgroundColor: theme.surface }]}
            accessible accessibilityLabel={primary === null ? `${theme.unit} unknown` : `${primary} ${unitFor(mode, primary)}`}>
            <Txt variant="number" color={theme.onSurface}>{primary === null ? "?" : String(primary)}</Txt>
            <Txt variant="label" color={theme.onSurface} style={styles.bigLabel}>
              {primary === null ? `${theme.unit} unknown` : mode === "bike" ? "bikes ready" : "docks free"}
            </Txt>
            <AvailabilityDots count={primary} kind={mode} color={theme.onSurface} />
          </Animated.View>
          <View style={[styles.sideCount, { backgroundColor: secondaryMode === "spot" ? colors.mint : colors.white }]}
            accessible accessibilityLabel={secondary === null ? `${modes[secondaryMode].unit} unknown` :
              `${secondary} ${unitFor(secondaryMode, secondary)}`}>
            <Txt variant="title" color={colors.ink}>{secondary === null ? "?" : String(secondary)}</Txt>
            <Txt variant="caption" color={colors.ink}>{secondaryMode === "bike" ? "bikes" : "free docks"}</Txt>
            <AvailabilityDots count={Math.min(secondary ?? 0, 6)} kind={secondaryMode}
              color={secondaryMode === "bike" ? colors.coralDeep : colors.ink} />
          </View>
        </View>

        <View style={styles.fresh}>
          <Icon name="clock" size={16} color={stale ? colors.coralDeep : colors.grey} />
          <Txt variant="caption" color={stale ? colors.coralDeep : colors.grey}>
            Updated {timeAgo(station.observedAt)}{stale ? " · may have changed" : ""}
            {station.open !== false ? " · station open" : ""}
          </Txt>
        </View>

        <View style={styles.actions}>
          {station.coordinates && <Button variant={mode} icon="directions" label="Get directions"
            accessibilityHint="Opens your maps app with a walking route" onPress={() => void directions()} />}
          <Button variant="ghost" icon={favourite ? "heartFill" : "heart"}
            label={favourite ? "Saved to favourites" : "Save to favourites"} onPress={onToggleFavourite} />
          {directionsFailed && station.coordinates && <View style={styles.notice} accessibilityRole="alert">
            <Txt variant="caption">Couldn’t open a maps app. The station is at
              {` ${station.coordinates.latitude.toFixed(5)}, ${station.coordinates.longitude.toFixed(5)}`}.</Txt>
          </View>}
        </View>
        <CityBikesCredit />
      </View>
    </ScrollView>

    <View style={[styles.controls, { top: insets.top + 8 }]} pointerEvents="box-none">
      <RoundButton icon="back" label="Go back" onPress={onBack} />
      <RoundButton icon={favourite ? "heartFill" : "heart"} color={colors.coralDeep}
        label={favourite ? "Remove from favourites" : "Save to favourites"} onPress={onToggleFavourite} />
    </View>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.cream },
  simpleHeader: { paddingHorizontal: 16, paddingTop: 8 },
  pad: { paddingHorizontal: 24, flexGrow: 1 },
  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 80 },
  controls: { position: "absolute", left: 16, right: 16, flexDirection: "row", justifyContent: "space-between" },
  content: { marginTop: -28, paddingTop: 24, paddingHorizontal: 24, gap: 18, backgroundColor: colors.cream,
    borderTopLeftRadius: radius.large, borderTopRightRadius: radius.large },
  title: { gap: 4 },
  closed: { padding: 14, borderRadius: radius.small, backgroundColor: colors.coralDeep },
  counts: { flexDirection: "row", gap: 12 },
  heroCount: { flex: 1, borderRadius: radius.large, paddingHorizontal: 22, paddingVertical: 18, gap: 6 },
  bigLabel: { marginTop: -6 },
  sideCount: { width: 118, borderRadius: radius.large, padding: 18, justifyContent: "flex-end", gap: 6 },
  fresh: { flexDirection: "row", alignItems: "center", gap: 8 },
  actions: { gap: 12 },
  notice: { padding: 14, borderRadius: radius.small, backgroundColor: colors.white },
});
