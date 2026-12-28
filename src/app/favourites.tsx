import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import { FlowFrame } from "@/components/flow/frame";
import { StateMessage } from "@/components/flow/state-message";
import { StationCard } from "@/components/stations/station-card";
import { Button } from "@/components/ui/button";
import { Dock } from "@/components/ui/dock";
import { Icon } from "@/components/ui/icon";
import { Headline, Txt } from "@/components/ui/text";
import { colors, favouriteColors, modes, otherMode, radius } from "@/design/flow";
import { bearingDegrees, distanceMetres, formatDistance } from "@/services/geo";
import { countFor } from "@/services/stations";
import { useAuth } from "@/state/auth";
import { useFavourites } from "@/state/favourites";
import { useSession } from "@/state/session";
import { useStations } from "@/state/stations";

// Figma v2 09 · Favourites: same stacked cards, in accent colours so they read as "yours".
export default function Favourites() {
  const { ids, ready, error, remove } = useFavourites();
  const { user, signOut } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const { mode, setMode, origin } = useSession();
  const { byId, stations, loading, failed, refresh } = useStations();
  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));
  const back = () => router.canGoBack() ? router.back() : router.replace("/");
  const theme = modes[mode];
  const other = otherMode(mode);

  return <View style={styles.screen}>
    <FlowFrame back={back} withDock>
      <View style={styles.body}>
        <View style={styles.pad}>
          <Headline lines={["your", "favourites"]} />
          {ids.length > 0 && <Txt variant="caption" color={colors.greyText} style={styles.caption}>
            {ids.length} saved · tap a card to open it
          </Txt>}
          {error && <Txt variant="caption" color={colors.coralDeep} accessibilityRole="alert">{error}</Txt>}
          {failed && stations.length > 0 && <Txt variant="caption" color={colors.coralDeep}>Couldn’t refresh, counts may be out of date.</Txt>}
        </View>

        {!ready ? <ActivityIndicator color={colors.ink} /> : !ids.length ?
          <StateMessage pose="waving" title={["no favourites", "yet"]}
            body="Tap the heart on any station to keep it here for next time.">
            <Button label="find a station" onPress={() => router.replace("/")} />
          </StateMessage> :
          <View>
            {ids.map((id, i) => {
              const station = byId(id);
              const first = i === 0, last = i === ids.length - 1;
              if (!station) {
                return <View key={id} style={[styles.missing, { zIndex: ids.length - i }, !first && styles.overlap]}>
                  {!stations.length ? (loading ? <ActivityIndicator color={colors.ink} />
                    : <Txt variant="caption">Live data unavailable for this station right now.</Txt>)
                    : <View style={styles.missingRow}>
                      <View style={styles.flex}>
                        <Txt variant="card">station unavailable</Txt>
                        <Txt variant="caption" color={colors.greyText}>It’s no longer in the Velo data.</Txt>
                      </View>
                      <Pressable accessibilityRole="button" accessibilityLabel="Remove unavailable station from favourites"
                        onPress={() => remove(id)} hitSlop={8} style={styles.remove}>
                        <Icon name="heartFill" size={22} color={colors.coralDeep} />
                      </Pressable>
                    </View>}
                </View>;
              }
              const count = countFor(station, mode);
              const otherCount = countFor(station, other);
              const distance = origin && station.coordinates ? distanceMetres(origin.coordinates, station.coordinates) : undefined;
              return <View key={id} style={{ zIndex: ids.length - i }}>
                <StationCard first={first} last={last}
                  letter={station.displayName[0]?.toUpperCase() ?? "•"} color={favouriteColors[i % favouriteColors.length] ?? colors.white}
                  name={station.displayName} count={count} unit={count === 1 ? theme.unitOne : theme.unit}
                  distance={distance !== undefined ? formatDistance(distance) : undefined}
                  angle={origin && station.coordinates ? bearingDegrees(origin.coordinates, station.coordinates) : undefined}
                  meta={`${otherCount ?? "?"} ${modes[other].unit}`}
                  warning={station.open === false ? "reporting as closed" : undefined}
                  onPress={() => router.push({ pathname: "/station/[id]", params: { id } })} />
              </View>;
            })}
            <Txt variant="caption" color={colors.greyText} style={styles.hint}>
              Saved stations stay here even when they’re empty. Open one to remove it.
            </Txt>
          </View>}

        {user && <View style={styles.account}>
          <View style={styles.accountText}>
            <Txt variant="caption" color={colors.greyText}>logged in as</Txt>
            <Txt variant="label" numberOfLines={1}>{user.email ?? "your account"}</Txt>
          </View>
          <Button variant="outline" label="log out" busy={signingOut}
            accessibilityHint="Your favourites stay in your account"
            onPress={() => { setSigningOut(true); void signOut(); }} />
        </View>}
      </View>
    </FlowFrame>
    <Dock mode={mode} onModeChange={setMode} />
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  body: { flexGrow: 1, gap: 16, paddingBottom: 8 },
  pad: { paddingHorizontal: 8, gap: 4 },
  caption: { marginTop: 4 },
  missing: { minHeight: 120, padding: 20, borderRadius: radius.card, backgroundColor: colors.card,
    borderWidth: 1, borderColor: colors.line, borderStyle: "dashed", justifyContent: "center" },
  overlap: { marginTop: -28, paddingTop: 46 },
  missingRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  flex: { flex: 1, gap: 2 },
  remove: { minWidth: 48, minHeight: 48, alignItems: "center", justifyContent: "center" },
  hint: { paddingHorizontal: 8, paddingTop: 12 },
  account: { marginTop: "auto", gap: 12, padding: 20, borderRadius: radius.card, backgroundColor: colors.card },
  accountText: { gap: 2 },
});
