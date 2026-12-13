import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from "react";
import { fetchStations, type Station } from "@/services/stations";

const FRESH_FOR_MS = 60_000; // PLAN §5: refresh on entry when data is older than 60 s. No background polling.

type StationsValue = {
  stations: Station[];
  /** Time of the last successful fetch (separate from each station's own observation time). */
  fetchedAt: number | null;
  loading: boolean;
  /** True when the latest request failed. Existing stations stay visible, labelled as out of date. */
  failed: boolean;
  /** Fetches unless data is younger than 60 s. `force` is for pull-to-refresh and retry buttons. */
  refresh: (force?: boolean) => Promise<void>;
  byId: (id: string) => Station | undefined;
};

const StationsContext = createContext<StationsValue | null>(null);

export function StationsProvider({ children }: { children: ReactNode }) {
  const [stations, setStations] = useState<Station[]>([]);
  const [fetchedAt, setFetchedAt] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const inFlight = useRef<Promise<void> | null>(null);
  const lastSuccess = useRef<number | null>(null);

  const refresh = useCallback((force = false) => {
    if (inFlight.current) return inFlight.current; // never run two requests at once
    if (!force && lastSuccess.current && Date.now() - lastSuccess.current < FRESH_FOR_MS) return Promise.resolve();
    setLoading(true);
    const request = fetchStations().then(result => {
      if (!result.length) throw new Error("Empty station response");
      const now = Date.now();
      lastSuccess.current = now;
      setStations(result);
      setFetchedAt(now);
      setFailed(false);
    }).catch(() => {
      setFailed(true);
    }).finally(() => {
      inFlight.current = null;
      setLoading(false);
    });
    inFlight.current = request;
    return request;
  }, []);

  const value = useMemo<StationsValue>(() => {
    const index = new Map(stations.map(station => [station.id, station]));
    return { stations, fetchedAt, loading, failed, refresh, byId: id => index.get(id) };
  }, [stations, fetchedAt, loading, failed, refresh]);

  return <StationsContext.Provider value={value}>{children}</StationsContext.Provider>;
}

export function useStations(): StationsValue {
  const value = useContext(StationsContext);
  if (!value) throw new Error("useStations must be used inside StationsProvider");
  return value;
}
