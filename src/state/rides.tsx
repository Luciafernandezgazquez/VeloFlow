import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { estimateCostCents, type VeloPlan } from "@/services/pricing";
import { type ActiveRide, endRide, type FinishedRide, startRide } from "@/services/rides";
import { useAuth } from "./auth";

// The active ride and rides that couldn't be saved yet live on the device, per user, so an app restart
// or being offline never loses them. Unsaved rides are retried when the app opens (and at login).
const ACTIVE_KEY = "veloflow.ride.active.v1"; // { userId, ride }
const PENDING_KEY = "veloflow.rides.pending.v1"; // { [userId]: FinishedRide[] }
const PLAN_KEY = "veloflow.plan.v1"; // VeloPlan, this device only

type Stored = { userId: string; ride: ActiveRide };
type Pending = Record<string, FinishedRide[]>;

type RidesValue = {
  /** The logged-in user's ride in progress, if any. */
  active: ActiveRide | null;
  start: (station: { id: string; name: string }) => void;
  /** Ends the active ride at a station. "queued" = saved on the device, uploaded later. */
  finish: (station: { id: string; name: string }) => Promise<"saved" | "queued">;
  /** Drops the active ride without saving it. */
  cancel: () => void;
  plan: VeloPlan | null;
  setPlan: (plan: VeloPlan | null) => void;
};

const RidesContext = createContext<RidesValue | null>(null);

const readJson = async <T,>(key: string): Promise<T | null> => {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
};
const writeJson = (key: string, value: unknown) =>
  (value === null ? AsyncStorage.removeItem(key) : AsyncStorage.setItem(key, JSON.stringify(value))).catch(() => {});

export function RidesProvider({ children }: { children: ReactNode }) {
  const userId = useAuth().user?.id ?? null;
  const [loaded, setLoaded] = useState(false);
  const [stored, setStored] = useState<Stored | null>(null);
  const [plan, setPlanState] = useState<VeloPlan | null>(null);
  const pending = useRef<Pending>({});
  const flushing = useRef(false);

  useEffect(() => {
    void (async () => {
      const [active, queue, savedPlan] = await Promise.all([
        readJson<Stored>(ACTIVE_KEY), readJson<Pending>(PENDING_KEY), readJson<VeloPlan>(PLAN_KEY),
      ]);
      setStored(active);
      pending.current = queue ?? {};
      setPlanState(savedPlan);
      setLoaded(true);
    })();
  }, []);

  /** Uploads this user's unsaved rides; whatever still fails stays queued for next time. */
  const flush = useCallback(async (id: string) => {
    if (flushing.current) return;
    flushing.current = true;
    try {
      const queue = pending.current[id] ?? [];
      const left: FinishedRide[] = [];
      for (const ride of queue) {
        try { await endRide(id, ride); } catch { left.push(ride); }
      }
      const next = { ...pending.current };
      if (left.length) next[id] = left; else delete next[id];
      pending.current = next;
      await writeJson(PENDING_KEY, Object.keys(next).length ? next : null);
      if (__DEV__ && queue.length) console.log(`[rides] retried ${queue.length}, ${left.length} still waiting`);
    } finally {
      flushing.current = false;
    }
  }, []);

  // App opened or someone logged in: retry their unsaved rides.
  useEffect(() => { if (loaded && userId) void flush(userId); }, [loaded, userId, flush]);

  const active = stored && stored.userId === userId ? stored.ride : null;

  const start = useCallback((station: { id: string; name: string }) => {
    if (!userId) return;
    const next = { userId, ride: startRide(station) };
    setStored(next);
    void writeJson(ACTIVE_KEY, next);
  }, [userId]);

  const cancel = useCallback(() => {
    setStored(null);
    void writeJson(ACTIVE_KEY, null);
  }, []);

  const finish = useCallback(async (station: { id: string; name: string }) => {
    if (!userId || !active) return "saved" as const;
    const endedAt = new Date();
    const ride: FinishedRide = {
      ...active,
      endStationId: station.id,
      endStationName: station.name,
      endedAt: endedAt.toISOString(),
      costCents: estimateCostCents(plan, new Date(active.startedAt), endedAt),
    };
    // Queue first, so the ride survives even if the app closes during the upload.
    pending.current = { ...pending.current, [userId]: [...(pending.current[userId] ?? []), ride] };
    await writeJson(PENDING_KEY, pending.current);
    cancel();
    await flush(userId);
    return (pending.current[userId] ?? []).some(r => r.startedAt === ride.startedAt) ? "queued" as const : "saved" as const;
  }, [userId, active, plan, cancel, flush]);

  const setPlan = useCallback((next: VeloPlan | null) => {
    setPlanState(next);
    void writeJson(PLAN_KEY, next);
  }, []);

  const value = useMemo(() => ({ active, start, finish, cancel, plan, setPlan }),
    [active, start, finish, cancel, plan, setPlan]);
  return <RidesContext.Provider value={value}>{children}</RidesContext.Provider>;
}

export function useRides(): RidesValue {
  const value = useContext(RidesContext);
  if (!value) throw new Error("useRides must be used inside RidesProvider");
  return value;
}
