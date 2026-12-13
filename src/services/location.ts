import * as Location from "expo-location";
import { isNearAntwerp, type Origin } from "./geo";

export type LocateResult =
  | { status: "ok"; origin: Origin }
  | { status: "denied" | "unavailable" | "outside" };

/** Asks for foreground location only when the person chose "Use my location" (PLAN §8). */
export async function locateDevice(): Promise<LocateResult> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return { status: "denied" };
    const position = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      new Promise<null>(resolve => setTimeout(() => resolve(null), 12_000)),
    ]) ?? await Location.getLastKnownPositionAsync();
    if (!position) return { status: "unavailable" };
    const coordinates = { latitude: position.coords.latitude, longitude: position.coords.longitude };
    if (!isNearAntwerp(coordinates)) return { status: "outside" };
    return { status: "ok", origin: { kind: "device", label: "your location", coordinates } };
  } catch {
    return { status: "unavailable" };
  }
}
