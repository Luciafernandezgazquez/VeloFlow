import { useEffect, useRef, useState } from "react";
import { Platform, Pressable, type StyleProp, StyleSheet, Text, View, type ViewStyle } from "react-native";
import MapView, { Marker, type Region } from "react-native-maps";
import { Icon } from "@/components/ui/icon";
import { colors, fonts } from "@/design/flow";
import type { Coordinates } from "@/services/stations";

// Native map: Apple Maps on iPhone (no key needed), Google Maps on Android.
// Expo Go works out of the box. A standalone Android build needs a Google Maps key in app.json
// (expo.android.config.googleMaps.apiKey). The web build uses station-map.web.tsx instead.

export type MapPin = { id: string; coordinates: Coordinates; letter: string; color: string };

function regionFor(points: Coordinates[]): Region {
  const lats = points.map(p => p.latitude), lngs = points.map(p => p.longitude);
  const minLat = Math.min(...lats), maxLat = Math.max(...lats), minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max(0.006, (maxLat - minLat) * 1.8),
    longitudeDelta: Math.max(0.006, (maxLng - minLng) * 1.8),
  };
}

export function StationMap({ origin, originIsDevice, pins, height = 300, insetTop = 0, insetBottom = 0, onPinPress, style }: {
  origin: Coordinates;
  originIsDevice: boolean;
  /** Letter dots in the card colours: pin A = card A. */
  pins: MapPin[];
  height?: number;
  /** Space covered by overlays. Pins are fitted inside the rest. */
  insetTop?: number;
  insetBottom?: number;
  onPinPress?: (id: string) => void;
  style?: StyleProp<ViewStyle>;
}) {
  const map = useRef<MapView>(null);
  const points = [origin, ...pins.map(pin => pin.coordinates)];
  const [moved, setMoved] = useState(false);
  // Custom marker views must be drawn once, then frozen, or Android re-renders them every frame.
  const [tracking, setTracking] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setTracking(false), 800);
    return () => clearTimeout(timer);
  }, [pins.length]);

  function fit(animated: boolean) {
    map.current?.fitToCoordinates(points, {
      edgePadding: { top: insetTop + 48, right: 48, bottom: insetBottom + 48, left: 48 },
      animated,
    });
    setMoved(false);
  }

  return <View style={[styles.wrap, { height }, style]}>
    <MapView ref={map} style={StyleSheet.absoluteFill} initialRegion={regionFor(points)}
      onMapReady={() => fit(false)}
      onPanDrag={() => setMoved(true)}
      showsUserLocation={originIsDevice}
      showsMyLocationButton={false}
      showsCompass={false}
      showsPointsOfInterests
      pitchEnabled={false}
      toolbarEnabled={false}
      userInterfaceStyle="light"
      accessibilityLabel={`Map of the ${pins.length} closest stations`}>
      {!originIsDevice && <Marker coordinate={origin} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={tracking}
        accessibilityLabel="Starting point">
        <View style={styles.preset} />
      </Marker>}
      {pins.slice().reverse().map(pin => {
        const best = pin.id === pins[0]?.id;
        const size = best ? 44 : 34;
        return <Marker key={pin.id} coordinate={pin.coordinates} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={tracking}
          zIndex={best ? 10 : 1} onPress={onPinPress ? () => onPinPress(pin.id) : undefined}
          accessibilityLabel={`Station ${pin.letter}`}>
          <View style={[styles.pin, { width: size, height: size, borderRadius: size / 2, backgroundColor: pin.color,
            borderWidth: best ? 2.5 : 1.5 }]}>
            <Text allowFontScaling={false} style={[styles.pinText, { fontSize: best ? 20 : 15 }]}>{pin.letter}</Text>
          </View>
        </Marker>;
      })}
    </MapView>
    {moved && <Pressable accessibilityRole="button" accessibilityLabel="Show all stations again" onPress={() => fit(true)}
      hitSlop={6} style={({ pressed }) => [styles.recenter, { bottom: insetBottom + 12 }, pressed && styles.pressed]}>
      <Icon name="recenter" size={18} />
    </Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  wrap: { overflow: "hidden", borderRadius: 30, backgroundColor: colors.mapLand },
  pin: { alignItems: "center", justifyContent: "center", borderColor: colors.ink,
    ...Platform.select({ ios: { shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } } }) },
  pinText: { fontFamily: fonts.display, color: colors.ink },
  preset: { width: 22, height: 22, borderRadius: 6, backgroundColor: colors.ink, borderWidth: 4, borderColor: colors.white },
  recenter: { position: "absolute", right: 12, width: 40, height: 40, borderRadius: 20, backgroundColor: colors.card,
    alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderStyle: "dashed", borderColor: "rgba(38,38,38,0.35)" },
  pressed: { transform: [{ scale: 0.94 }] },
});
