import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { loadRemoteFavourites, removeRemoteFavourite, saveRemoteFavourite } from "@/services/supabase";
import { useAuth } from "@/state/auth";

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

/** Favourites belong to the logged-in account (Supabase `favourites` table).
 *  The device keeps a copy so the list shows instantly and survives a bad connection.
 *  On login the device copy is merged into the account; on logout it is cleared. */
export function FavouritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [ids, setIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const idsRef = useRef<string[]>([]);
  const previousUser = useRef<string | null>(null);

  const persist = useCallback((next: string[]) => {
    idsRef.current = next;
    setIds(next);
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      .then(() => setError(null))
      .catch(() => setError("Couldn't save favourites on this device. They'll be kept until you close the app."));
  }, []);

  // 1. Device copy, read once.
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
      idsRef.current = local;
      setIds(local);
      setLoaded(true);
    })();
    return () => { active = false; };
  }, []);

  // 2. Follow the account: merge on login, clear on logout.
  useEffect(() => {
    if (!loaded) return;
    const before = previousUser.current;
    previousUser.current = userId;

    if (!userId) {
      if (before) {
        // Logged out: don't leave this account's favourites on a shared phone.
        idsRef.current = [];
        setIds([]);
        setError(null);
        void AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
      }
      return;
    }

    let active = true;
    void (async () => {
      const remote = await loadRemoteFavourites(userId).catch(() => null);
      if (!active || !remote) return;
      const local = idsRef.current;
      persist(Array.from(new Set([...local, ...remote])));
      // Favourites saved on this device before logging in move into the account.
      for (const stationId of local) {
        if (!remote.includes(stationId)) void saveRemoteFavourite(userId, stationId).catch(() => {});
      }
    })();
    return () => { active = false; };
  }, [loaded, userId, persist]);

  const remove = useCallback((id: string) => {
    persist(ids.filter(existing => existing !== id));
    if (userId) void removeRemoteFavourite(userId, id).catch(() => {});
  }, [ids, persist, userId]);

  const toggle = useCallback((id: string) => {
    if (ids.includes(id)) { remove(id); return; }
    persist([...ids, id]);
    if (userId) void saveRemoteFavourite(userId, id).catch(() => {});
  }, [ids, persist, remove, userId]);

  const value = useMemo<FavouritesValue>(() => ({
    ids, ready: loaded, error, toggle, remove, isFavourite: id => ids.includes(id),
  }), [ids, loaded, error, toggle, remove]);

  return <FavouritesContext.Provider value={value}>{children}</FavouritesContext.Provider>;
}

export function useFavourites(): FavouritesValue {
  const value = useContext(FavouritesContext);
  if (!value) throw new Error("useFavourites must be used inside FavouritesProvider");
  return value;
}
