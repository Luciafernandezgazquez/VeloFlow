import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { deleteRide, type FinishedRide, listRidesForMonth } from "@/services/rides";
import { brusselsDay, dayKey } from "@/services/time";
import { useAuth } from "./auth";
import { useRides } from "./rides";

/** A ride on the calendar. `id` is null and `synced` false while it's still waiting on the phone. */
export type CalendarRide = FinishedRide & { id: string | null; synced: boolean; day: string };

/** Rides of one month (Antwerp days), saved and not yet uploaded, grouped by day ("2026-12-12"). */
export function useMonthRides(year: number, month: number) {
  const userId = useAuth().user?.id ?? null;
  const { unsynced, discardUnsynced } = useRides();
  const [saved, setSaved] = useState<{ key: string; rides: CalendarRide[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const request = useRef(0);
  const monthKey = dayKey(year, month, 1).slice(0, 7);

  const load = useCallback(async () => {
    if (!userId) return;
    const id = ++request.current;
    setLoading(true);
    try {
      const rides = await listRidesForMonth(userId, year, month);
      if (id !== request.current) return; // an older month answered late
      setSaved({ key: monthKey, rides: rides.map(r => ({ ...r, synced: true, day: brusselsDay(new Date(r.startedAt)) })) });
      setFailed(false);
    } catch (error) {
      console.error(`[rides] couldn't load ${monthKey}:`, error);
      if (id === request.current) setFailed(true);
    } finally {
      if (id === request.current) setLoading(false);
    }
  }, [userId, year, month, monthKey]);

  // Reload when the screen shows, the month changes, or a waiting ride finishes uploading.
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  const waiting = unsynced.length;
  const previous = useRef(waiting);
  useEffect(() => {
    if (waiting < previous.current) void load();
    previous.current = waiting;
  }, [waiting, load]);

  const byDay = useMemo(() => {
    // Last result for this month stays visible while reloading; another month's data never shows.
    const savedRides = saved?.key === monthKey ? saved.rides : [];
    const savedStarts = new Set(savedRides.map(r => r.startedAt));
    const waitingRides: CalendarRide[] = unsynced
      .filter(r => !savedStarts.has(r.startedAt))
      .map(r => ({ ...r, id: null, synced: false, day: brusselsDay(new Date(r.startedAt)) }))
      .filter(r => r.day.startsWith(monthKey));
    const map = new Map<string, CalendarRide[]>();
    for (const ride of [...savedRides, ...waitingRides].sort((a, b) => a.startedAt.localeCompare(b.startedAt))) {
      map.set(ride.day, [...(map.get(ride.day) ?? []), ride]);
    }
    return map;
  }, [saved, monthKey, unsynced]);

  const remove = useCallback(async (ride: CalendarRide) => {
    if (!ride.id) { discardUnsynced(ride.startedAt); return; }
    try {
      await deleteRide(ride.id);
    } catch (error) {
      console.error("[rides] couldn't delete ride:", error);
      throw error;
    }
    await load();
  }, [discardUnsynced, load]);

  return { byDay, loaded: saved?.key === monthKey, loading, failed, retry: load, remove };
}
