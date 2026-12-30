import { supabase } from "./supabase";
import { brusselsDay, dayKey } from "./time";

// Rides are recorded in the app (CityBikes has no user trips). Table + RLS: supabase/rides.sql.
// A ride lives on the device while it's active, and is written to Supabase as one complete row when it ends.

/** A ride that has started and not ended yet. Kept on the device only. */
export type ActiveRide = {
  startStationId: string;
  startStationName: string;
  /** ISO time. */
  startedAt: string;
};

/** A finished ride, as saved (or waiting to be saved) in Supabase. */
export type FinishedRide = ActiveRide & {
  endStationId: string;
  endStationName: string;
  /** ISO time. */
  endedAt: string;
  costCents: number | null;
};

export type Ride = FinishedRide & { id: string; createdAt: string };

type RideRow = {
  id: string;
  start_station_id: string;
  start_station_name: string;
  end_station_id: string;
  end_station_name: string;
  started_at: string;
  ended_at: string;
  cost_cents: number | null;
  created_at: string;
};

/** Starts a ride at a station, now. Saving it on the device is up to the caller (state/rides). */
export function startRide(station: { id: string; name: string }, now: Date = new Date()): ActiveRide {
  return { startStationId: station.id, startStationName: station.name, startedAt: now.toISOString() };
}

/** Ends a ride: one complete row in Supabase. Safe to retry: a ride already saved is left as it is
 *  (unique user_id + started_at). Throws when it can't be saved, e.g. offline. */
export async function endRide(userId: string, ride: FinishedRide): Promise<void> {
  if (!supabase) throw new Error("Supabase isn't set up");
  const { error } = await supabase.from("rides").upsert({
    user_id: userId,
    start_station_id: ride.startStationId,
    start_station_name: ride.startStationName,
    end_station_id: ride.endStationId,
    end_station_name: ride.endStationName,
    started_at: ride.startedAt,
    ended_at: ride.endedAt,
    cost_cents: ride.costCents,
  }, { onConflict: "user_id,started_at", ignoreDuplicates: true });
  if (error) throw error;
}

/** The user's rides that started in a month (month 1–12) in Antwerp time, oldest first. */
export async function listRidesForMonth(userId: string, year: number, month: number): Promise<Ride[]> {
  if (!supabase) return [];
  // Fetch a day either side, then keep the rides whose Antwerp day is in this month.
  const from = new Date(Date.UTC(year, month - 1, 1) - 86_400_000);
  const to = new Date(Date.UTC(year, month, 1) + 86_400_000);
  const { data, error } = await supabase.from("rides").select("*").eq("user_id", userId)
    .gte("started_at", from.toISOString()).lt("started_at", to.toISOString()).order("started_at");
  if (error) throw error;
  const prefix = dayKey(year, month, 1).slice(0, 7);
  return ((data ?? []) as RideRow[]).filter(row => brusselsDay(new Date(row.started_at)).startsWith(prefix)).map(row => ({
    id: row.id,
    startStationId: row.start_station_id,
    startStationName: row.start_station_name,
    endStationId: row.end_station_id,
    endStationName: row.end_station_name,
    startedAt: row.started_at,
    endedAt: row.ended_at,
    costCents: row.cost_cents,
    createdAt: row.created_at,
  }));
}

export async function deleteRide(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from("rides").delete().eq("id", id);
  if (error) throw error;
}

/** "12:04" while under an hour, then "1:02:09". */
export function rideTimer(startedAt: string, now: number = Date.now()): string {
  const total = Math.max(0, Math.floor((now - new Date(startedAt).getTime()) / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}
