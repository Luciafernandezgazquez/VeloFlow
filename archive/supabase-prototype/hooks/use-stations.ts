import { useCallback, useEffect, useRef, useState } from "react";
import { fetchStations, type Station } from "@/services/stations";

export function useStations() {
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const activeRequest = useRef<AbortController | null>(null);

  const load = useCallback(async (initial = false) => {
    if (activeRequest.current) return;
    const controller = new AbortController();
    activeRequest.current = controller;
    setError(null);
    if (initial) setLoading(true);
    else setRefreshing(true);
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      const result = await fetchStations(controller.signal);
      if (activeRequest.current === controller) setStations(result);
    } catch {
      if (activeRequest.current === controller) {
        setError("Could not update stations. Check your connection and try again.");
      }
    } finally {
      clearTimeout(timeout);
      if (activeRequest.current === controller) {
        activeRequest.current = null;
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void load(true);
    return () => {
      const controller = activeRequest.current;
      activeRequest.current = null;
      controller?.abort();
    };
  }, [load]);

  const reload = useCallback(() => { void load(); }, [load]);
  return { stations, loading, refreshing, error, reload };
}
