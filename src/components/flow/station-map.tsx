import { Image } from "expo-image";
import { useLayoutEffect, useRef, useState } from "react";
import { Linking, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Icon } from "@/components/ui/icon";
import { colors, fonts, modes, type TravelMode } from "@/design/flow";
import type { Coordinates } from "@/services/stations";

const tile = 256;
const MIN_ZOOM = 11;
const MAX_ZOOM = 18; // OpenStreetMap tiles go up to 19, CARTO to 20.

// Map look. CARTO's calm basemaps need a free key (carto.com/basemaps/apikey, no account needed).
// Put it in .env.local as EXPO_PUBLIC_CARTO_KEY=... and restart `npx expo start`.
// Without a key the map falls back to the standard OpenStreetMap style, so it never breaks.
// Change MAP_STYLE to restyle the whole map:
//   "light_all"            calm light grey with labels (current)
//   "light_nolabels"       same, without street names
//   "voyager"              warmer, more colourful
//   "dark_all"             dark mode
const MAP_STYLE = "light_all";
const CARTO_KEY = process.env.EXPO_PUBLIC_CARTO_KEY;
const tileUrl = (z: number, x: number, y: number) => CARTO_KEY
  ? `https://basemaps.cartocdn.com/rastertiles/${MAP_STYLE}/${z}/${x}/${y}@2x.png?key=${encodeURIComponent(CARTO_KEY)}`
  : `https://tile.openstreetmap.org/${z}/${x}/${y}.png`;
const MAP_CREDIT = CARTO_KEY ? "© OpenStreetMap © CARTO" : "© OpenStreetMap";

export type MapPin = { id: string; coordinates: Coordinates; count: number };

// Normalized Web Mercator coordinates (0–1), shared by the tiles and markers.
function project(point: Coordinates) {
  const latitude = Math.max(-85.0511, Math.min(85.0511, point.latitude));
  return {
    x: (point.longitude + 180) / 360,
    y: (1 - Math.asinh(Math.tan(latitude * Math.PI / 180)) / Math.PI) / 2,
  };
}

const clampZoom = (z: number) => Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, z));

/** Lightweight tile map (no native map module, works in Expo Go).
 *  Pinch to zoom, drag to move, +/− buttons, and a recenter button. The best station gets the biggest pin. */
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
  // The person's own zoom and pan on top of the automatic fit. `null` = follow the fit.
  const [view, setView] = useState<{ zoom: number; x: number; y: number } | null>(null);
  const theme = modes[mode];
  const pinFill = mode === "bike" ? theme.strong : theme.surface;
  const pinText = mode === "bike" ? colors.white : colors.ink;

  // Automatic fit: origin + all pins inside the visible area.
  const all = [origin, ...pins.map(pin => pin.coordinates)].map(project);
  const xs = all.map(p => p.x), ys = all.map(p => p.y);
  const left = Math.min(...xs), right = Math.max(...xs);
  const top = Math.min(...ys), bottom = Math.max(...ys);
  const padX = 44, padTop = insetTop + 36, padBottom = insetBottom + 36;
  const availableW = Math.max(60, width - padX * 2), availableH = Math.max(60, height - padTop - padBottom);
  const fit = Math.min(availableW / Math.max(1e-6, right - left), availableH / Math.max(1e-6, bottom - top));
  const fitZoom = clampZoom(Math.floor(Math.log2(Math.max(1, fit) / tile)));
  // Centre of the visible area (between the top controls and the sheet), in normalized units.
  const visibleCentreY = padTop + availableH / 2;
  const fitWorld = 2 ** fitZoom * tile;
  const fitCentre = { x: (left + right) / 2, y: (top + bottom) / 2 + (height / 2 - visibleCentreY) / fitWorld };

  const zoom = view?.zoom ?? fitZoom;
  const centre = view ? { x: view.x, y: view.y } : fitCentre;
  const tilesPerSide = 2 ** zoom;
  const world = tilesPerSide * tile;
  const x0 = centre.x * world - width / 2;
  const y0 = centre.y * world - height / 2;

  // Live gesture transform (UI thread). Committed into `view` when the gesture ends.
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const scale = useSharedValue(1);
  useLayoutEffect(() => { tx.set(0); ty.set(0); scale.set(1); }, [view, tx, ty, scale]);

  // Gesture callbacks run later on the UI thread; keep them pointed at the latest position.
  const latest = useRef({ zoom, centre, world });
  useLayoutEffect(() => { latest.current = { zoom, centre, world }; });

  function commit(dx: number, dy: number, pinch: number) {
    const { zoom: z, centre: c, world: w } = latest.current;
    const factor = Math.max(0.25, Math.min(4, pinch));
    const nextZoom = clampZoom(z + Math.round(Math.log2(factor)));
    setView({ zoom: nextZoom, x: c.x - dx / (w * factor), y: c.y - dy / (w * factor) });
  }
  function zoomBy(steps: number) {
    const { zoom: z, centre: c } = latest.current;
    setView({ zoom: clampZoom(z + steps), x: c.x, y: c.y });
  }

  // Pan and pinch can run together; commit once, when the last one ends.
  const active = useSharedValue(0);
  const pan = usePanGesture({
    minDistance: 6,
    onActivate: () => { "worklet"; active.set(active.get() + 1); },
    onUpdate: e => { "worklet"; tx.set(e.translationX); ty.set(e.translationY); },
    onDeactivate: () => {
      "worklet";
      active.set(Math.max(0, active.get() - 1));
      if (active.get() === 0) scheduleOnRN(commit, tx.get(), ty.get(), scale.get());
    },
  });
  const pinch = usePinchGesture({
    onActivate: () => { "worklet"; active.set(active.get() + 1); },
    onUpdate: e => { "worklet"; scale.set(Math.max(0.4, Math.min(4, e.scale))); },
    onDeactivate: () => {
      "worklet";
      active.set(Math.max(0, active.get() - 1));
      if (active.get() === 0) scheduleOnRN(commit, tx.get(), ty.get(), scale.get());
    },
  });
  const gestures = useSimultaneousGestures(pan, pinch);
  const layerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: scale.get() }],
  }));

  const tiles = [];
  if (width > 0) {
    for (let x = Math.floor(x0 / tile) - 1; x < (x0 + width) / tile + 1; x++) {
      for (let y = Math.max(0, Math.floor(y0 / tile) - 1); y < Math.min(tilesPerSide, (y0 + height) / tile + 1); y++) {
        const column = ((x % tilesPerSide) + tilesPerSide) % tilesPerSide;
        tiles.push(<Image key={`${zoom}/${x}/${y}`} accessible={false} cachePolicy="disk" transition={120}
          source={{ uri: tileUrl(zoom, column, y),
            headers: Platform.OS === "web" ? undefined : { "User-Agent": "VeloFlow/1.0 (Antwerp bike station finder)" } }}
          style={{ position: "absolute", left: x * tile - x0, top: y * tile - y0, width: tile, height: tile }} />);
      }
    }
  }
  const at = (point: Coordinates) => { const p = project(point); return { left: p.x * world - x0, top: p.y * world - y0 }; };
  const me = at(origin);

  return <View style={[styles.map, { height }]} onLayout={e => setWidth(e.nativeEvent.layout.width)}>
    <GestureDetector gesture={gestures}>
      <Animated.View style={[StyleSheet.absoluteFill, layerStyle]}>
        {tiles}
        {/* Warm cream wash so the brand colours, not the map, carry the screen. */}
        <View pointerEvents="none" style={[styles.wash, { left: -width, top: -height, width: width * 3, height: height * 3 }]} />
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
      </Animated.View>
    </GestureDetector>

    <View style={[styles.zoomControls, { bottom: insetBottom + 14 }]}>
      <MapButton icon="plus" label="Zoom in" onPress={() => zoomBy(1)} disabled={zoom >= MAX_ZOOM} />
      <MapButton icon="minus" label="Zoom out" onPress={() => zoomBy(-1)} disabled={zoom <= MIN_ZOOM} />
      {view && <MapButton icon="recenter" label="Show all stations again" onPress={() => setView(null)} />}
    </View>
    <Text accessibilityRole="link" onPress={() => void Linking.openURL("https://www.openstreetmap.org/copyright")}
      style={[styles.credit, { bottom: insetBottom + 4 }]}>{MAP_CREDIT}</Text>
  </View>;
}

function MapButton({ icon, label, onPress, disabled }: {
  icon: "plus" | "minus" | "recenter"; label: string; onPress: () => void; disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled}
    onPress={onPress} hitSlop={4} style={({ pressed }) => [styles.mapButton, pressed && styles.pressed, disabled && styles.disabled]}>
    <Icon name={icon} size={18} />
  </Pressable>;
}

const styles = StyleSheet.create({
  map: { overflow: "hidden", backgroundColor: colors.mapLand },
  wash: { position: "absolute", backgroundColor: colors.cream, opacity: 0.3 },
  halo: { position: "absolute", width: 60, height: 60, borderRadius: 30, backgroundColor: colors.mintDeep, opacity: 0.18 },
  me: { position: "absolute", width: 22, height: 22, borderRadius: 11, backgroundColor: colors.mintDeep, borderWidth: 4, borderColor: colors.white },
  preset: { position: "absolute", width: 22, height: 22, borderRadius: 6, backgroundColor: colors.ink, borderWidth: 4, borderColor: colors.white },
  pin: { position: "absolute", alignItems: "center", justifyContent: "center", borderColor: colors.white,
    shadowColor: "#3A2A14", shadowOpacity: 0.18, shadowRadius: 6, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  pinText: { fontFamily: fonts.display },
  zoomControls: { position: "absolute", right: 14, gap: 8 },
  mapButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: "center", justifyContent: "center",
    shadowColor: "#3A2A14", shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3 },
  pressed: { transform: [{ scale: 0.94 }] },
  disabled: { opacity: 0.4 },
  credit: { position: "absolute", left: 8, fontSize: 10, color: colors.grey, backgroundColor: "rgba(255,255,255,0.8)",
    paddingHorizontal: 4, borderRadius: 4, overflow: "hidden" },
});
