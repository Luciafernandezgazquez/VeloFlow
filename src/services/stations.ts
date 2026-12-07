export type Station = {
  id: string;
  name: string;
  free_bikes: number | null;
  empty_slots: number | null;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function count(value: unknown): number | null {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : null;
}

export function parseStations(data: unknown): Station[] {
  if (!isRecord(data) || !isRecord(data.network) || !Array.isArray(data.network.stations)) {
    throw new Error("Invalid station response");
  }
  return data.network.stations.map((station: unknown) => {
    if (!isRecord(station) || typeof station.id !== "string" || !station.id ||
      typeof station.name !== "string" || !station.name) {
      throw new Error("Invalid station record");
    }
    return { id: station.id, name: station.name,
      free_bikes: count(station.free_bikes), empty_slots: count(station.empty_slots) };
  });
}

export async function fetchStations(signal: AbortSignal): Promise<Station[]> {
  const response = await fetch("https://api.citybik.es/v2/networks/velo-antwerpen", { signal });
  if (!response.ok) throw new Error("Could not load stations");
  return parseStations(await response.json());
}
