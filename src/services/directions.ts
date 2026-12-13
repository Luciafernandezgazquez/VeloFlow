import { Linking, Platform } from "react-native";
import type { Coordinates } from "./stations";

/** Opens the device's maps app with a walking route to the station. Returns false if nothing could open it. */
export async function openDirections(destination: Coordinates, label: string): Promise<boolean> {
  const { latitude, longitude } = destination;
  const name = encodeURIComponent(label);
  const candidates = Platform.select({
    ios: [`maps://?daddr=${latitude},${longitude}&dirflg=w&q=${name}`,
      `https://maps.apple.com/?daddr=${latitude},${longitude}&dirflg=w`],
    android: [`google.navigation:q=${latitude},${longitude}&mode=w`,
      `geo:${latitude},${longitude}?q=${latitude},${longitude}(${name})`],
    default: [],
  });
  candidates.push(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=walking`);
  for (const url of candidates) {
    try {
      await Linking.openURL(url);
      return true;
    } catch {
      // Try the next option.
    }
  }
  return false;
}
