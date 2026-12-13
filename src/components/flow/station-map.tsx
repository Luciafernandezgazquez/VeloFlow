import { Image } from "expo-image";
import { useState } from "react";
import { Linking, Platform, Text, View } from "react-native";
import { colors } from "@/design/flow";
import type { Coordinates } from "@/services/stations";

const height = 300;
const tile = 256;

// Normalized Web Mercator coordinates, shared by the tiles and markers.
function project(point: Coordinates) {
  const latitude = Math.max(-85.0511, Math.min(85.0511, point.latitude));
  return {
    x: (point.longitude + 180) / 360,
    y: (1 - Math.asinh(Math.tan(latitude * Math.PI / 180)) / Math.PI) / 2,
  };
}

export function StationMap({ origin, stations, located }: {
  origin: Coordinates; stations: Coordinates[]; located: boolean;
}) {
  const [width, setWidth] = useState(0);
  const points = [origin, ...stations].map(project);
  const xs = points.map(p => p.x), ys = points.map(p => p.y);
  const left = Math.min(...xs), right = Math.max(...xs);
  const top = Math.min(...ys), bottom = Math.max(...ys);
  const fit = Math.min((width - 48) / Math.max(0.000001, right - left),
    (height - 60) / Math.max(0.000001, bottom - top));
  const zoom = Math.max(0, Math.min(16, Math.floor(Math.log2(Math.max(1, fit) / tile))));
  const tilesPerSide = 2 ** zoom;
  const world = tilesPerSide * tile;
  const x0 = (left + right) * world / 2 - width / 2;
  const y0 = (top + bottom) * world / 2 - height / 2;
  const tiles = [];
  for (let x = Math.floor(x0 / tile); x < (x0 + width) / tile; x++) {
    for (let y = Math.max(0, Math.floor(y0 / tile)); y < Math.min(tilesPerSide, (y0 + height) / tile); y++) {
      const column = ((x % tilesPerSide) + tilesPerSide) % tilesPerSide;
      tiles.push(<Image key={`${zoom}/${x}/${y}`} accessible={false} cachePolicy="disk"
        source={{ uri: `https://tile.openstreetmap.org/${zoom}/${column}/${y}.png`,
          headers: Platform.OS === "web" ? undefined : { "User-Agent": "VeloFlow/1.0 (Antwerp bike station finder)" } }}
        style={{ position: "absolute", left: x * tile - x0, top: y * tile - y0, width: tile, height: tile }} />);
    }
  }
  return <View style={{ height, overflow: "hidden", backgroundColor: colors.mint }} onLayout={e => setWidth(e.nativeEvent.layout.width)}>
    {width > 0 && tiles}
    {width > 0 && points.map((point, i) => <View key={i} style={{ position: "absolute", left: point.x * world - x0 - 12,
      top: point.y * world - y0 - 12, width: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center",
      borderWidth: 2, borderColor: "white", backgroundColor: i ? colors.ink : "#3267A3", zIndex: i ? 1 : 2 }}>
      <Text style={{ color: "white", fontWeight: "bold" }}>{i || (located ? "•" : "C")}</Text>
    </View>)}
    <Text accessibilityRole="link" onPress={() => void Linking.openURL("https://www.openstreetmap.org/copyright")}
      style={{ position: "absolute", bottom: 0, right: 0, backgroundColor: "white", fontSize: 11, zIndex: 3 }}>© OpenStreetMap contributors</Text>
  </View>;
}
