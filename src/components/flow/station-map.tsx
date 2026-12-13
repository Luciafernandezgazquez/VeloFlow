import { Image } from "expo-image";
import { useState } from "react";
import { Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, fonts, modes, type TravelMode } from "@/design/flow";
import type { Coordinates } from "@/services/stations";

const tile = 256;

export type MapPin = { id: string; coordinates: Coordinates; count: number };

// Normalized Web Mercator coordinates, shared by the tiles and markers.
function project(point: Coordinates) {
  const latitude = Math.max(-85.0511, Math.min(85.0511, point.latitude));
  return {
    x: (point.longitude + 180) / 360,
    y: (1 - Math.asinh(Math.tan(latitude * Math.PI / 180)) / Math.PI) / 2,
  };
}

/** Lightweight tile map (no native map module, works in Expo Go). The best station gets the biggest pin. */
export function StationMap({ origin, originIsDevice, pins, mode, height = 300, insetTop = 0, insetBottom = 0, onPinPress }: {
  origin: Coordinates;
  originIsDevice: boolean;
  pins: MapPin[];
  mode: TravelMode;
  height?: number;
  /** Space covered by overlays (buttons on top, the list sheet at the bottom). Pins are fitted inside the rest. */
  insetTop?: number;
  insetBottom?: number;
  onPinPress?: (id: string) => void;
}) {
  const [width, setWidth] = useState(0);
  const theme = modes[mode];
  const pinFill = mode === "bike" ? theme.strong : theme.surface;
  const pinText = mode === "bike" ? colors.white : colors.ink;

  const all = [origin, ...pins.map(pin => pin.coordinates)].map(project);
  const xs = all.map(p => p.x), ys = all.map(p => p.y);
  const left = Math.min(...xs), right = Math.max(...xs);
  const top = Math.min(...ys), bottom = Math.max(...ys);
  const padX = 44, padTop = insetTop + 36, padBottom = insetBottom + 36;
  const availableW = Math.max(60, width - padX * 2), availableH = Math.max(60, height - padTop - padBottom);
  const fit = Math.min(availableW / Math.max(1e-6, right - left), availableH / Math.max(1e-6, bottom - top));
  const zoom = Math.max(11, Math.min(17, Math.floor(Math.log2(Math.max(1, fit) / tile))));
  const tilesPerSide = 2 ** zoom;
  const world = tilesPerSide * tile;
  const x0 = (left + right) * world / 2 - width / 2;
  const y0 = (top + bottom) * world / 2 - (padTop + availableH / 2);

  const tiles = [];
  if (width > 0) {
    for (let x = Math.floor(x0 / tile); x < (x0 + width) / tile; x++) {
      for (let y = Math.max(0, Math.floor(y0 / tile)); y < Math.min(tilesPerSide, (y0 + height) / tile); y++) {
        const column = ((x % tilesPerSide) + tilesPerSide) % tilesPerSide;
        tiles.push(<Image key={`${zoom}/${x}/${y}`} accessible={false} cachePolicy="disk" transition={150}
          source={{ uri: `https://tile.openstreetmap.org/${zoom}/${column}/${y}.png`,
            headers: Platform.OS === "web" ? undefined : { "User-Agent": "VeloFlow/1.0 (Antwerp bike station finder)" } }}
          style={{ position: "absolute", left: x * tile - x0, top: y * tile - y0, width: tile, height: tile }} />);
      }
    }
  }
  const at = (point: Coordinates) => { const p = project(point); return { left: p.x * world - x0, top: p.y * world - y0 }; };
  const me = at(origin);

  return <View style={[styles.map, { height }]} onLayout={e => setWidth(e.nativeEvent.layout.width)}
    accessibilityLabel={`Map of the ${pins.length} closest stations`} accessible={false}>
    {tiles}
    {/* Warm cream wash so the brand colours, not the map, carry the screen. */}
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.wash]} />
    {width > 0 && <>
      <View pointerEvents="none" style={[styles.halo, { left: me.left - 30, top: me.top - 30 }]} />
      <View pointerEvents="none" style={[originIsDevice ? styles.me : styles.preset, { left: me.left - 11, top: me.top - 11 }]} />
      {pins.slice().reverse().map(pin => {
        const best = pin.id === pins[0]?.id;
        const size = best ? 56 : 40;
        const p = at(pin.coordinates);
        return <Pressable key={pin.id} onPress={onPinPress ? () => onPinPress(pin.id) : undefined}
          accessibilityRole="button" accessibilityLabel={`${pin.count} ${pin.count === 1 ? theme.unitOne : theme.unit}`}
          hitSlop={6}
          style={[styles.pin, { left: p.left - size / 2, top: p.top - size / 2, width: size, height: size,
            borderRadius: size / 2, backgroundColor: pinFill, borderWidth: best ? 5 : 3 }]}>
          <Text allowFontScaling={false} style={[styles.pinText, { color: pinText, fontSize: best ? 22 : 16 }]}>{pin.count}</Text>
        </Pressable>;
      })}
    </>}
    <Text accessibilityRole="link" onPress={() => void Linking.openURL("https://www.openstreetmap.org/copyright")}
      style={[styles.credit, { bottom: insetBottom + 4 }]}>© OpenStreetMap</Text>
  </View>;
}

const styles = StyleSheet.create({
  map: { overflow: "hidden", backgroundColor: colors.mapLand },
  wash: { backgroundColor: colors.cream, opacity: 0.35 },
  halo: { position: "absolute", width: 60, height: 60, borderRadius: 30, backgroundColor: colors.mintDeep, opacity: 0.18 },
  me: { position: "absolute", width: 22, height: 22, borderRadius: 11, backgroundColor: colors.mintDeep, borderWidth: 4, borderColor: colors.white },
  preset: { position: "absolute", width: 22, height: 22, borderRadius: 6, backgroundColor: colors.ink, borderWidth: 4, borderColor: colors.white },
  pin: { position: "absolute", alignItems: "center", justifyContent: "center", borderColor: colors.white,
    shadowColor: "#3A2A14", shadowOpacity: 0.18, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  pinText: { fontFamily: fonts.display },
  credit: { position: "absolute", right: 8, fontSize: 10, color: colors.grey, backgroundColor: "rgba(255,255,255,0.8)",
    paddingHorizontal: 4, borderRadius: 4, overflow: "hidden" },
});
