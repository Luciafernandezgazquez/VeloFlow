export type Coordinates = { latitude: number; longitude: number };

export type Station = {
  id: string;
  /** Name as the provider sends it, e.g. "077- Blauwtorenplein". */
  name: string;
  /** Name without the station number prefix, e.g. "Blauwtorenplein". */
  displayName: string;
  /** Velo station number from `extra.uid`, when present. */
  number: string | null;
  /** Provider-supplied street label from `extra.address`. Never derived from coordinates. */
  address: string | null;
  coordinates: Coordinates | null;
  /** `null` means unknown — never treat unknown as zero. */
  free_bikes: number | null;
  empty_slots: number | null;
  /** When the provider observed this station. */
  observedAt: Date | null;
  /** `false` only when the provider explicitly reports a non-open status. */
  open: boolean | null;
};

export const NETWORK_URL = "https://api.citybik.es/v2/networks/velo-antwerpen";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function count(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : null;
}

function text(value: unknown): string | null {
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** CityBikes sends Antwerp timestamps like "2026-12-13T18:16:26.805583+00:00Z" (offset AND "Z"),
 *  which Hermes cannot parse. Drop the redundant "Z" and the extra sub-millisecond digits. */
export function parseTimestamp(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  const cleaned = value.trim()
    .replace(/([+-]\d{2}:\d{2})Z$/, "$1")
    .replace(/(\.\d{3})\d+/, "$1");
  const date = new Date(cleaned);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "077- Blauwtorenplein" / "316 - D.E. Van Damme" → "Blauwtorenplein" / "D.E. Van Damme". */
export function cleanName(name: string): string {
  const stripped = name.replace(/^\s*\d+\s*-\s*/, "").trim();
  return stripped || name.trim();
}

function parseStation(station: unknown): Station | null {
  if (!isRecord(station) || typeof station.id !== "string" || !station.id ||
    typeof station.name !== "string" || !station.name.trim()) return null;
  const { latitude, longitude } = station;
  const coordinates = typeof latitude === "number" && Number.isFinite(latitude) && Math.abs(latitude) <= 90 &&
    typeof longitude === "number" && Number.isFinite(longitude) && Math.abs(longitude) <= 180 &&
    !(latitude === 0 && longitude === 0) ? { latitude, longitude } : null;
  const extra = isRecord(station.extra) ? station.extra : {};
  const status = text(extra.status);
  return {
    id: station.id,
    name: station.name,
    displayName: cleanName(station.name),
    number: text(extra.uid),
    address: text(extra.address),
    coordinates,
    free_bikes: count(station.free_bikes),
    empty_slots: count(station.empty_slots),
    observedAt: parseTimestamp(station.timestamp),
    // Antwerp reports "OPN" for open stations. Anything else is treated as not operational.
    open: status === null ? null : status.toUpperCase() === "OPN",
  };
}

export function parseStations(data: unknown): Station[] {
  if (!isRecord(data) || !isRecord(data.network) || !Array.isArray(data.network.stations)) {
    throw new Error("Invalid station response");
  }
  // Skip unusable records instead of failing the whole list.
  return data.network.stations.flatMap(station => parseStation(station) ?? []);
}

export async function fetchStations(signal?: AbortSignal): Promise<Station[]> {
  const response = await fetch(NETWORK_URL, { signal });
  if (!response.ok) throw new Error(`Could not load stations (${response.status})`);
  return parseStations(await response.json());
}

export function countFor(station: Station, mode: "bike" | "spot"): number | null {
  return mode === "bike" ? station.free_bikes : station.empty_slots;
}
