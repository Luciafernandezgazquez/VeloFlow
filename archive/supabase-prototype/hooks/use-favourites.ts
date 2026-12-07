import { useCallback, useEffect, useRef, useState } from "react";
import { loadFavourites, removeFavourite, saveFavourite } from "../services/favourites";

export function useFavourites(userId: string | undefined) {
  const [ids, setIds] = useState<Set<string>>(new Set());
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [readyUser, setReadyUser] = useState<string>();
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const generation = useRef(0);
  const inFlight = useRef(new Set<string>());
  const savedIds = useRef(new Set<string>());

  useEffect(() => {
    const current = ++generation.current;
    const controller = new AbortController();
    savedIds.current = new Set();
    inFlight.current = new Set();
    setIds(new Set());
    setPendingIds(new Set());
    setReadyUser(undefined);
    setLoading(true);
    setError(null);
    if (userId) {
      void loadFavourites(userId, controller.signal).then((result) => {
        if (generation.current !== current) return;
        savedIds.current = result;
        setIds(result);
        setReadyUser(userId);
      }).catch(() => {
        if (generation.current === current) setError("Could not load favourites. Please retry.");
      }).finally(() => {
        if (generation.current === current) setLoading(false);
      });
    }
    return () => { generation.current++; controller.abort(); };
  }, [userId, attempt]);

  const toggle = useCallback(async (stationId: string) => {
    if (!userId || readyUser !== userId || loading || inFlight.current.has(stationId)) return;
    const current = generation.current;
    const wasSaved = savedIds.current.has(stationId);
    inFlight.current.add(stationId);
    setPendingIds(new Set(inFlight.current));
    setError(null);
    try {
      if (wasSaved) await removeFavourite(userId, stationId);
      else await saveFavourite(userId, stationId);
      if (generation.current !== current) return;
      const next = new Set(savedIds.current);
      if (wasSaved) next.delete(stationId);
      else next.add(stationId);
      savedIds.current = next;
      setIds(next);
    } catch {
      if (generation.current === current) setError("Could not save your change. Tap the star to try again.");
    } finally {
      if (generation.current === current) {
        inFlight.current.delete(stationId);
        setPendingIds(new Set(inFlight.current));
      }
    }
  }, [userId, readyUser, loading]);

  const ready = !!userId && readyUser === userId;
  return { ids: ready ? ids : new Set<string>(), pendingIds, loading, ready, error,
    toggle, retry: () => setAttempt((value) => value + 1) };
}
