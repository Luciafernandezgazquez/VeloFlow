import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import Animated, { ReduceMotion, ZoomIn } from "react-native-reanimated";
import { FlowFrame } from "@/components/flow/frame";
import { StateMessage } from "@/components/flow/state-message";
import { Button, CircleButton } from "@/components/ui/button";
import { Arrow, LetterBadge } from "@/components/ui/shapes";
import { Headline, Txt } from "@/components/ui/text";
import { colors, modes, motion, otherMode, radius } from "@/design/flow";
import { openDirections } from "@/services/directions";
import { bearingDegrees, distanceMetres, formatDistance, walkMinutes } from "@/services/geo";
import { countFor, type Station } from "@/services/stations";
import { isStale, timeAgo } from "@/services/time";
import { useFavourites } from "@/state/favourites";
import { useRides } from "@/state/rides";
import { useSession } from "@/state/session";
import { useStations } from "@/state/stations";

// Figma v2 06 · Station detail: one giant colour block, then go.
export default function StationDetail() {
  const { id, letter } = useLocalSearchParams<{ id: string; letter?: string }>();
  const { byId, stations, loading, failed, refresh } = useStations();
  const { isFavourite, toggle, remove } = useFavourites();
  const station = id ? byId(id) : undefined;
  const back = () => router.canGoBack() ? router.back() : router.replace("/");

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  if (!station) {
    return <FlowFrame back={back}>
      {!stations.length && loading ? <View style={styles.center}><ActivityIndicator color={colors.ink} /></View>
        : !stations.length && failed ? <StateMessage pose="shrug" title={["the data is", "taking a nap"]}
          body="We couldn't reach the Velo data. Check your connection, or try again in a moment.">
          <Button icon="refresh" label="try again" busy={loading} onPress={() => void refresh(true)} />
        </StateMessage>
        : <StateMessage pose="shrug" title={["station", "unavailable"]}
          body="This station isn't in the Velo data any more. It may be closed or renamed.">
          {id && isFavourite(id) && <Button label="remove from favourites" onPress={() => { remove(id); back(); }} />}
          <Button variant="outline" label="go back" onPress={back} />
        </StateMessage>}
    </FlowFrame>;
  }

  const favourite = isFavourite(station.id);
  return <FlowFrame back={back} right={<CircleButton icon={favourite ? "heartFill" : "heart"}
    color={favourite ? colors.coralDeep : colors.ink}
    label={favourite ? "Remove from favourites" : "Save to favourites"} onPress={() => toggle(station.id)} />}>
    <StationView station={station} letter={letter || station.displayName[0]?.toUpperCase() || "A"}
      favourite={favourite} onToggleFavourite={() => toggle(station.id)} />
  </FlowFrame>;
}

function StationView({ station, letter, favourite, onToggleFavourite }: {
  station: Station; letter: string; favourite: boolean; onToggleFavourite: () => void;
}) {
  const { mode, origin } = useSession();
  const [directionsFailed, setDirectionsFailed] = useState(false);
  const rides = useRides();
  const theme = modes[mode];
  const count = countFor(station, mode);
  const other = otherMode(mode);
  const otherCount = countFor(station, other);
  const stale = isStale(station.observedAt);
  const distance = origin && station.coordinates ? distanceMetres(origin.coordinates, station.coordinates) : null;
  const angle = origin && station.coordinates ? bearingDegrees(origin.coordinates, station.coordinates) : null;

  async function directions() {
    if (!station.coordinates) return;
    setDirectionsFailed(!(await openDirections(station.coordinates, station.displayName)));
  }

  return <View style={styles.body}>
    <View style={[styles.hero, { backgroundColor: theme.surface }]}>
      <View style={styles.heroTop}>
        <View style={styles.row}>
          <LetterBadge letter={letter} />
          {distance !== null && <View style={styles.chip}>
            <Txt variant="label" color={colors.white}>{formatDistance(distance)} · {walkMinutes(distance)} min walk</Txt>
          </View>}
        </View>
        <View>
          <Headline lines={[station.displayName.toLowerCase(), station.number ? `station ${station.number}` : "velo station"]}
            second={theme.accentText} size={station.displayName.length > 16 ? 34 : 42} />
          {station.address && <Txt variant="caption" style={styles.soft}>{station.address}</Txt>}
        </View>
      </View>
      <View style={styles.heroBottom}>
        {angle !== null ? <Arrow size={92} angle={angle} /> : <View />}
        {/* The one in-screen animation here: the big number appears (220 ms, no bounce). */}
        <Animated.View entering={ZoomIn.duration(motion.duration).easing(motion.easing).reduceMotion(ReduceMotion.System)} style={styles.count}
          accessible accessibilityLabel={count === null ? `${theme.unit} unknown` : `${count} ${count === 1 ? theme.unitOne : theme.unit}`}>
          <Txt variant="label">{count === null ? `${theme.unit} unknown` : theme.ready}</Txt>
          <Txt variant="numberXL" style={styles.bigNumber} adjustsFontSizeToFit numberOfLines={1}>
            {count === null ? "?" : String(count)}</Txt>
        </Animated.View>
      </View>
    </View>

    {station.open === false && <View style={styles.closed} accessibilityRole="alert">
      <Txt variant="label" color={colors.white}>This station is reporting as closed right now.</Txt>
    </View>}

    <View style={styles.facts}>
      <View style={[styles.fact, { backgroundColor: other === "spot" ? colors.mint : colors.coral }]} accessible
        accessibilityLabel={otherCount === null ? `${modes[other].unit} unknown` : `${otherCount} ${modes[other].unit}`}>
        <Txt variant="number" style={styles.factNumber}>{otherCount === null ? "?" : String(otherCount)}</Txt>
        <Txt variant="caption">{modes[other].unit}</Txt>
      </View>
      <View style={[styles.fact, { backgroundColor: colors.card }]} accessible
        accessibilityLabel={`Updated ${timeAgo(station.observedAt)}${stale ? ", may have changed" : ""}`}>
        <Txt variant="card">{timeAgo(station.observedAt)}</Txt>
        <Txt variant="caption" color={stale ? colors.coralDeep : colors.ink}>{stale ? "may have changed" : "last update"}</Txt>
      </View>
    </View>

    <View style={styles.actions}>
      {station.coordinates && <Button icon="directions" label="get directions"
        accessibilityHint="Opens your maps app with a walking route" onPress={() => void directions()} />}
      {mode === "bike" && (rides.active
        ? <Txt variant="caption" color={colors.greyText} style={styles.riding}>
          you’re already riding, from {rides.active.startStationName}</Txt>
        : <Button variant="outline" icon="bike" label="start ride from here"
          accessibilityHint="Starts a ride timer from this station"
          onPress={() => rides.start({ id: station.id, name: station.displayName })} />)}
      <Button variant="outline" icon={favourite ? "heartFill" : "heart"}
        label={favourite ? "saved to favourites" : "save to favourites"} onPress={onToggleFavourite} />
      {directionsFailed && station.coordinates && <View style={styles.notice} accessibilityRole="alert">
        <Txt variant="caption">Couldn’t open a maps app. The station is at
          {` ${station.coordinates.latitude.toFixed(5)}, ${station.coordinates.longitude.toFixed(5)}`}.</Txt>
      </View>}
    </View>
  </View>;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: "center", justifyContent: "center", paddingVertical: 80 },
  body: { gap: 12, paddingBottom: 16 },
  hero: { minHeight: 420, borderRadius: radius.large, paddingTop: 20, paddingHorizontal: 22, paddingBottom: 18, justifyContent: "space-between", gap: 24 },
  heroTop: { gap: 20 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  chip: { paddingVertical: 9, paddingHorizontal: 16, borderRadius: radius.pill, backgroundColor: colors.ink },
  soft: { opacity: 0.75, marginTop: 6 },
  heroBottom: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 12 },
  count: { alignItems: "flex-end", flexShrink: 1 },
  bigNumber: { fontSize: 150, lineHeight: 140, letterSpacing: -7 },
  closed: { padding: 14, borderRadius: radius.small, backgroundColor: colors.ink },
  facts: { flexDirection: "row", gap: 12 },
  riding: { textAlign: "center", paddingVertical: 8 },
  fact: { flex: 1, minHeight: 108, borderRadius: radius.card, paddingHorizontal: 18, paddingBottom: 16, justifyContent: "flex-end", gap: 2 },
  factNumber: { fontSize: 44, lineHeight: 46 },
  actions: { gap: 10, paddingTop: 4 },
  notice: { padding: 14, borderRadius: radius.small, backgroundColor: colors.card },
});
