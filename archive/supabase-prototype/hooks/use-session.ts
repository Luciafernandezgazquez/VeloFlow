import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../utils/supabase";

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let mounted = true;
    let receivedEvent = false;
    setLoading(true);
    setError(null);
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      receivedEvent = true;
      setSession(nextSession);
      setLoading(false);
      setError(null);
    });
    void supabase.auth.getSession().then(({ data, error: restoreError }) => {
      if (!mounted || receivedEvent) return;
      if (restoreError) throw restoreError;
      setSession(data.session);
      setLoading(false);
    }).catch(() => {
      if (!mounted || receivedEvent) return;
      setError("Could not restore your session. Please try again.");
      setLoading(false);
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, [attempt]);

  return { session, loading, error, retry: () => setAttempt((value) => value + 1) };
}
