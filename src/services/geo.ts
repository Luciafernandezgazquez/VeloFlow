import type { Coordinates, Station } from "./stations";
import { countFor } from "./stations";

export type Origin = {
  kind: "device" | "preset";
  /** Shown as "from …" next to distances. */
  label: string;
  coordinates: Coordinates;
};

export const ANTWERP_CENTRE: Coordinates = { latitude: 51.2194, longitude: 4.4025 };

// Starting points when location is denied or unavailable. Distances are labelled "from <name>".
export const PRESETS: Origin[] = [
  { kind: "preset", label: "Antwerpen-Centraal", coordinates: { latitude: 51.2172, longitude: 4.4211 } },
  { kind: "preset", label: "Groenplaats", coordinates: { latitude: 51.2190, longitude: 4.4010 } },
  { kind: "preset", label: "Meir", coordinates: { latitude: 51.2181, longitude: 4.4083 } },
  { kind: "preset", label: "Stadscampus (UAntwerpen)", coordinates: { latitude: 51.2229, longitude: 4.4101 } },
  { kind: "preset", label: "Het Zuid (KMSKA)", coordinates: { latitude: 51.2087, longitude: 4.3946 } },
  { kind: "preset", label: "Het Eilandje (MAS)", coordinates: { latitude: 51.2289, longitude: 4.4048 } },
];

/** Straight-line (Haversine) distance in metres. */
export function distanceMetres(a: Coordinates, b: Coordinates): number {
  const rad = Math.PI / 180;
  const h = Math.sin((b.latitude - a.latitude) * rad / 2) ** 2 +
    Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) *
    Math.sin((b.longitude - a.longitude) * rad / 2) ** 2;
  return 12_742_000 * Math.asin(Math.sqrt(Math.min(1, h)));
}

export function formatDistance(metres: number): string {
  if (metres < 1000) return `${Math.max(10, Math.round(metres / 10) * 10)} m`;
  return `${(metres / 1000).toFixed(metres < 10_000 ? 1 : 0)} km`;
}

/** Velo only covers Antwerp. Further away than this, distances stop being useful. */
export function isNearAntwerp(point: Coordinates): boolean {
  return distanceMetres(point, ANTWERP_CENTRE) <= 20_000;
}

export type RankedStation = Station & { coordinates: Coordinates; distance: number; count: number };

/** PLAN §6: eligible = open (or unknown status) with a known, positive count for the mode.
 *  Sorted by distance from the origin, then by the higher count. */
export function rankStations(stations: Station[], mode: "bike" | "spot", origin: Coordinates): RankedStation[] {
  return stations.flatMap(station => {
    const count = countFor(station, mode);
    if (!station.coordinates || station.open === false || count === null || count <= 0) return [];
    return [{ ...station, coordinates: station.coordinates, count, distance: distanceMetres(origin, station.coordinates) }];
  }).sort((a, b) => a.distance - b.distance || b.count - a.count);
}

/** Screen angle from `from` to `to` in degrees: 0 = east (→), 90 = south (↓), clockwise. For the heavy arrows. */
export function bearingDegrees(from: Coordinates, to: Coordinates): number {
  const dx = (to.longitude - from.longitude) * Math.cos(from.latitude * Math.PI / 180);
  const dy = -(to.latitude - from.latitude);
  return Math.atan2(dy, dx) * 180 / Math.PI;
}

/** Rough walking time at 80 m per minute. */
export function walkMinutes(metres: number): number {
  return Math.max(1, Math.round(metres / 80));
}
