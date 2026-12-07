import { useState } from "react";
import { Alert, Button } from "react-native";
import { supabase } from "../../utils/supabase";

export function SignOutButton() {
  const [busy, setBusy] = useState(false);
  async function signOut() {
    if (busy) return;
    setBusy(true);
    try {
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
    } catch {
      Alert.alert("Sign-out failed", "Could not sign out. Please try again.");
    } finally { setBusy(false); }
  }
  return <Button title={busy ? "Signing out…" : "Sign out"} disabled={busy} onPress={signOut} />;
}
