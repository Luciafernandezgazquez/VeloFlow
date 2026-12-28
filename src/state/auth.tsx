import { isAuthRetryableFetchError, type User } from "@supabase/supabase-js";
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AppState, Platform } from "react-native";
import { supabase } from "@/services/supabase";

type AuthValue = {
  /** The logged-in account, or null. See `accountUser` for what counts. */
  user: User | null;
  /** True until the stored session has been checked. No app screen renders before that. */
  loading: boolean;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

/** Ways to log in. Anything else (anonymous sessions, the removed email code) counts as signed out.
 *  An email-code account gets back in by logging in with Google using the same email (Supabase links them). */
const LOGIN_PROVIDERS = ["google"];

function providersOf(user: User): string[] {
  return [user.app_metadata.provider, ...(user.app_metadata.providers ?? []), ...(user.identities ?? []).map(i => i.provider)]
    .filter((p): p is string => typeof p === "string");
}

/** Logged in = a real account with an email that signed in with Google. */
export function accountUser(user: User | null | undefined): User | null {
  if (!user || user.is_anonymous || !user.email) return null;
  return providersOf(user).some(p => LOGIN_PROVIDERS.includes(p)) ? user : null;
}

function logState(state: "loading" | "signed out" | User) {
  if (!__DEV__) return;
  if (typeof state === "string") console.log(`[auth] ${state}`);
  else console.log(`[auth] signed in as ${state.email} (${providersOf(state).filter(p => LOGIN_PROVIDERS.includes(p)).join(", ")})`);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(!!supabase);

  useEffect(() => {
    if (!supabase) { logState("signed out"); return; }
    const client = supabase;
    let active = true;
    let checked = false;
    logState("loading");

    const apply = (next: User | null) => {
      if (!active) return;
      setUser(next);
      logState(next ?? "signed out");
    };

    void (async () => {
      let next: User | null = null;
      try {
        const { data } = await client.auth.getSession();
        if (data.session) {
          // The stored session is only a copy on the phone. Ask Supabase whether the account still exists.
          const { data: fresh, error } = await client.auth.getUser();
          const offline = !!error && isAuthRetryableFetchError(error);
          const candidate = error ? (offline ? data.session.user : null) : fresh.user;
          next = accountUser(candidate);
          // Rejected, anonymous or without email: clear it so it can't open the app.
          if (!next) await client.auth.signOut({ scope: "local" }).catch(() => {});
        }
      } catch {
        next = null;
      } finally {
        checked = true;
        if (active) {
          apply(next);
          setLoading(false);
        }
      }
    })();

    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      // The startup check above decides the first state; afterwards follow login, logout and refreshes.
      if (!checked || event === "INITIAL_SESSION") return;
      apply(accountUser(session?.user));
    });

    // Refresh the token only while the app is in the foreground (Supabase's React Native advice).
    const appState = Platform.OS === "web" ? null : AppState.addEventListener("change", state => {
      if (state === "active") void client.auth.startAutoRefresh();
      else void client.auth.stopAutoRefresh();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
      appState?.remove();
    };
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    // Local scope: clears this device's session and works without internet.
    // onAuthStateChange logs the change; setting it here too covers a failed sign-out call.
    await supabase.auth.signOut({ scope: "local" }).catch(() => {});
    setUser(null);
  }, []);

  const value = useMemo(() => ({ user, loading, signOut }), [user, loading, signOut]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
