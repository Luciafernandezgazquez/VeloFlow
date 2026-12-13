import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { StationMap } from "@/components/flow/station-map";
import { colors, fonts } from "@/design/flow";
import { fetchStations, type Coordinates, type Station } from "@/services/stations";

const central = { latitude: 51.2172, longitude: 4.4211 };

function distanceKm(a: Coordinates, b: Coordinates) {
  const rad = Math.PI / 180;
  const h = Math.sin((b.latitude - a.latitude) * rad / 2) ** 2 +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) *
    Math.sin((b.longitude - a.longitude) * rad / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function NearbyBikes() {
  const [position, setPosition] = useState<Coordinates | null>(null);
  const [locating, setLocating] = useState(true);
  const [stations, setStations] = useState<Station[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    async function locate() {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!active || !permission.granted) return;
      const result = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      if (active) setPosition(result.coords);
    }
    void locate().catch(() => {}).finally(() => { if (active) setLocating(false); });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void fetchStations(controller.signal).then(result => {
      if (!controller.signal.aborted) { setStations(result); setStatus("ready"); }
    }).catch(() => { if (!controller.signal.aborted) setStatus("error"); });
    return () => controller.abort();
  }, [refresh]);

  const origin = position ?? central;
  const nearby = stations.flatMap(station => station.coordinates && station.free_bikes && station.free_bikes > 0
    ? [{ ...station, coordinates: station.coordinates, distance: distanceKm(origin, station.coordinates) }] : [])
    .sort((a, b) => a.distance - b.distance).slice(0, 5);
  return <View style={styles.body}>
      <Text accessibilityRole="header" style={styles.title}>Nearby bikes</Text>
      <Text>{position ? "Blue dot · Your location" : locating ? "Finding your location · Showing Antwerp Central" :
        "Location unavailable · Showing distances from Antwerp Central"}</Text>
      <StationMap origin={origin} stations={nearby.map(s => s.coordinates)} located={!!position} />
      {status === "loading" && <Text>Checking bike availability…</Text>}
      {status === "error" && <Text>Station updates are unavailable. Try refreshing.</Text>}
      {status === "ready" && !nearby.length && <Text>No Antwerp stations are reporting available bikes.</Text>}
      {nearby.map((s, i) => <View key={s.id} style={styles.row}>
        <Text style={styles.name}>{i + 1}. {s.name}</Text>
        <Text>{s.free_bikes} {s.free_bikes === 1 ? "bike" : "bikes"} available · {s.distance < 1 ?
          Math.round(s.distance * 1000) + " m" : s.distance.toFixed(1) + " km"}</Text>
      </View>)}
      <Pressable accessibilityRole="button" disabled={status === "loading"} onPress={() => { setStatus("loading"); setRefresh(n => n + 1); }} style={styles.refresh}>
        <Text style={styles.name}>Refresh availability</Text>
      </Pressable>
    </View>;
}

const styles = StyleSheet.create({
  body: { paddingVertical: 24, gap: 12 },
  title: { fontFamily: fonts.display, fontSize: 36, fontWeight: "900", color: colors.ink },
  name: { color: colors.ink, fontWeight: "700", fontSize: 16 },
  row: { gap: 4, paddingBottom: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.line },
  refresh: { padding: 14, alignItems: "center", backgroundColor: colors.mint, borderRadius: 12 },
});
