import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { loadRemoteFavourites, removeRemoteFavourite, saveRemoteFavourite, syncUserId } from "@/services/supabase";

const STORAGE_KEY = "veloflow.favourites.v1";

type FavouritesValue = {
  ids: string[];
  ready: boolean;
  /** Shown when the device could not save a change. The app stays usable. */
  error: string | null;
  isFavourite: (id: string) => boolean;
  toggle: (id: string) => void;
  remove: (id: string) => void;
};

const FavouritesContext = createContext<FavouritesValue | null>(null);

/** The device is the source of truth (works offline, no account).
 *  When Supabase keys and anonymous sign-ins are available, changes are mirrored to the `favourites` table. */
export function FavouritesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const userId = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      let local: string[] = [];
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const parsed: unknown = raw ? JSON.parse(raw) : [];
        local = Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === "string") : [];
      } catch {
        if (active) setError("Favourites couldn't be loaded on this device.");
      }
      if (!active) return;
      setIds(local);
      setReady(true);
      // Optional cloud sync, never blocking the UI.
      const id = await syncUserId();
      if (!active || !id) return;
      userId.current = id;
      const remote = await loadRemoteFavourites(id);
      if (!active || !remote) return;
      const merged = Array.from(new Set([...local, ...remote]));
      setIds(merged);
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(merged)).catch(() => {});
      for (const stationId of local) if (!remote.includes(stationId)) void saveRemoteFavourite(id, stationId).catch(() => {});
    })();
    return () => { active = false; };
  }, []);

  const persist = useCallback((next: string[]) => {
    setIds(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      .then(() => setError(null))
      .catch(() => setError("Couldn't save favourites on this device. They'll be kept until you close the app."));
  }, []);

  const remove = useCallback((id: string) => {
    persist(ids.filter(existing => existing !== id));
    if (userId.current) void removeRemoteFavourite(userId.current, id).catch(() => {});
  }, [ids, persist]);

  const toggle = useCallback((id: string) => {
    if (ids.includes(id)) { remove(id); return; }
    persist([...ids, id]);
    if (userId.current) void saveRemoteFavourite(userId.current, id).catch(() => {});
  }, [ids, persist, remove]);

  const value = useMemo<FavouritesValue>(() => ({
    ids, ready, error, toggle, remove, isFavourite: id => ids.includes(id),
  }), [ids, ready, error, toggle, remove]);

  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>;
}

export function useFavourites(): FavouritesValue {
  const value = useContext(FavouritesContext);
  if (!value) throw new Error("useFavourites must be used inside FavouritesProvider");
  return value;
}
