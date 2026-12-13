import { router, useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { FlowFrame } from "@/components/flow/frame";
import { StateMessage } from "@/components/flow/state-message";
import { StationRow } from "@/components/stations/station-row";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Txt } from "@/components/ui/text";
import { colors, radius, space } from "@/design/flow";
import { distanceMetres, formatDistance } from "@/services/geo";
import { countFor } from "@/services/stations";
import { useFavourites } from "@/state/favourites";
import { useSession } from "@/state/session";
import { useStations } from "@/state/stations";

// PLAN §7 · Favourites: saved stations with both counts, kept visible even when unavailable.
export default function Favourites() {
  const { ids, ready, error, remove } = useFavourites();
  const { mode, origin } = useSession();
  const { byId, stations, loading, failed, refresh } = useStations();
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));
  const back = () => router.canGoBack() ? router.back() : router.replace("/");

  return <FlowFrame back={back}>
    <View style={styles.body}>
      <Txt variant="hero" accessibilityRole="header">your favourites</Txt>
      {error && <Txt variant="caption" color={colors.coralDeep} accessibilityRole="alert">{error}</Txt>}
      {failed && stations.length > 0 && <Txt variant="caption" color={colors.coralDeep}>
        Couldn’t refresh, counts may be out of date.
      </Txt>}

      {!ready ? <ActivityIndicator color={colors.coralDeep} /> : !ids.length ?
        <StateMessage pose="waving" title="no favourites yet"
          body="Tap the heart on any station to keep it here for next time.">
          <Button variant={mode} label="Find a station" onPress={() => router.replace("/")} />
        </StateMessage> :
        <View style={styles.list}>
          {ids.map(id => {
            const station = byId(id);
            if (!station) {
              if (!stations.length) return <View key={id} style={styles.placeholder}>
                {loading ? <ActivityIndicator color={colors.grey} /> : <Txt variant="caption" color={colors.grey}>
                  Live data unavailable for this station right now.</Txt>}
              </View>;
              return <View key={id} style={styles.unavailable}>
                <View style={styles.unavailableText}>
                  <Txt variant="subtitle">Station unavailable</Txt>
                  <Txt variant="caption" color={colors.grey}>It’s no longer in the Velo data.</Txt>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel="Remove unavailable station from favourites"
                  onPress={() => remove(id)} hitSlop={8} style={styles.removeButton}>
                  <Icon name="heartFill" size={22} color={colors.coralDeep} />
                </Pressable>
              </View>;
            }
            const other = countFor(station, mode === "bike" ? "spot" : "bike");
            const distance = origin && station.coordinates ?
              `${formatDistance(distanceMetres(origin.coordinates, station.coordinates))} · ` : "";
            const otherLabel = mode === "bike" ? `${other ?? "?"} free docks` : `${other ?? "?"} bikes`;
            return <StationRow key={id} mode={mode} count={countFor(station, mode)} name={station.displayName}
              meta={`${distance}${otherLabel}`} favourite
              warning={station.open === false ? "reporting as closed" : undefined}
              onPress={() => router.push({ pathname: "/station/[id]", params: { id } })} />;
          })}
          <Txt variant="caption" color={colors.grey}>Open a station to remove it from your favourites.</Txt>
        </View>}
    </View>
  </FlowFrame>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, gap: 16, paddingTop: space.small, paddingBottom: space.large },
  list: { gap: 10 },
  placeholder: { minHeight: 84, borderRadius: radius.card, backgroundColor: colors.white, alignItems: "center", justifyContent: "center", padding: 16 },
  unavailable: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 84, padding: 16, borderRadius: radius.card,
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line, borderStyle: "dashed" },
  unavailableText: { flex: 1, gap: 2 },
  removeButton: { minWidth: 48, minHeight: 48, alignItems: "center", justifyContent: "center" },
});
