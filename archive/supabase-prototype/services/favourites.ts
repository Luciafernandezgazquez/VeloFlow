import { supabase } from "../utils/supabase";

export async function loadFavourites(userId: string, signal: AbortSignal): Promise<Set<string>> {
  const { data, error } = await supabase.from("favourites").select("station_id")
    .eq("user_id", userId).abortSignal(signal);
  if (error) throw error;
  return new Set((data ?? []).map((row: { station_id: string }) => row.station_id));
}

export async function saveFavourite(userId: string, stationId: string) {
  const { error } = await supabase.from("favourites").insert({ station_id: stationId, user_id: userId });
  // A second device may already have saved this station. The primary key prevents duplicates.
  if (error && error.code !== "23505") throw error;
}

export async function removeFavourite(userId: string, stationId: string) {
  const { error } = await supabase.from("favourites").delete()
    .eq("user_id", userId).eq("station_id", stationId);
  if (error) throw error;
}
