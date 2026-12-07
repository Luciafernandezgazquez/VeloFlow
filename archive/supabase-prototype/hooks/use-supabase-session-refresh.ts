import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import { supabase } from "../utils/supabase";

// Mount once in the root layout; the web client manages its own refresh lifecycle.
export function useSupabaseSessionRefresh() {
  useEffect(() => {
    if (Platform.OS === "web") return;

    const updateRefresh = (state: string | null | undefined) => {
      if (state === "active") supabase.auth.startAutoRefresh();
      else supabase.auth.stopAutoRefresh();
    };

    updateRefresh(AppState.currentState);
    const subscription = AppState.addEventListener("change", updateRefresh);
    return () => {
      subscription.remove();
      supabase.auth.stopAutoRefresh();
    };
  }, []);
}
