import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { Platform } from "react-native";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** `null` when .env.local has no Supabase keys — login then shows that it isn't set up. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key, {
  auth: {
    ...(Platform.OS !== "web" ? { storage: AsyncStorage } : {}),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
}) : null;

// Favourites of the logged-in user (RLS: user_id = auth.uid(), see supabase/favourites.sql).
export async function loadRemoteFavourites(userId: string): Promise<string[] | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.from("favourites").select("station_id").eq("user_id", userId);
  if (error) return null;
  return (data ?? []).map((row: { station_id: string }) => row.station_id);
}

export async function saveRemoteFavourite(userId: string, stationId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from("favourites").insert({ station_id: stationId, user_id: userId });
  // 23505 = already saved (another device). The primary key prevents duplicates.
  if (error && error.code !== "23505") throw error;
}

export async function removeRemoteFavourite(userId: string, stationId: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from("favourites").delete().eq("user_id", userId).eq("station_id", stationId);
  if (error) throw error;
}
