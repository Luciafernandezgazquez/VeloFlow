import { Image } from "expo-image";
import { useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { FlowFrame } from "@/components/flow/frame";
import { WelcomeMascot } from "@/components/flow/welcome-mascot";
import { Button } from "@/components/ui/button";
import { Headline, Txt } from "@/components/ui/text";
import { colors } from "@/design/flow";
import { signInWithGoogle } from "@/services/auth";

const googleG = require("@/assets/flow/google-g.svg");

// Login. Accounts are required; Google is the only way in.
export default function Login() {
  const { width } = useWindowDimensions();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function continueWithGoogle() {
    if (busy) return;
    setBusy(true);
    setError(null);
    const problem = await signInWithGoogle();
    // On success AuthProvider gets the session and the layout switches to the app by itself.
    setBusy(false);
    if (problem && problem !== "cancelled") setError(problem);
  }

  return <FlowFrame>
    <View style={styles.body}>
      <Headline lines={["welcome", "to velo flow"]} />
      <View style={styles.art}><WelcomeMascot size={Math.min(width * 0.6, 240)} /></View>
      <View style={styles.actions}>
        {error && <Txt variant="caption" color={colors.coralDeep} accessibilityRole="alert">{error}</Txt>}
        <Button label="continue with Google" busy={busy} onPress={() => void continueWithGoogle()}
          leading={<View style={styles.gBadge}><Image source={googleG} style={styles.g} accessible={false} /></View>} />
        <Txt variant="caption" color={colors.greyText} style={styles.center}>
          we use your Google account only to save your favourites
        </Txt>
      </View>
    </View>
  </FlowFrame>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, gap: 16, paddingHorizontal: 8, paddingTop: 24, paddingBottom: 16 },
  art: { alignItems: "center" },
  actions: { gap: 12, paddingTop: 8 },
  // Google's G sits on a white circle so its colours stay correct on the black pill.
  gBadge: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.white, alignItems: "center", justifyContent: "center" },
  g: { width: 16, height: 16 },
  center: { textAlign: "center" },
});
