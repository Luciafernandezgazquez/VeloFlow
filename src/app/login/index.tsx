import { router } from "expo-router";
import { useState } from "react";
import { StyleSheet, TextInput, useWindowDimensions, View } from "react-native";
import { FlowFrame } from "@/components/flow/frame";
import { WelcomeMascot } from "@/components/flow/welcome-mascot";
import { Button } from "@/components/ui/button";
import { Headline, Txt } from "@/components/ui/text";
import { colors, fonts, radius } from "@/design/flow";
import { normalizeEmail, sendCode, signInWithGoogle } from "@/services/auth";

// Login 1 · Email. Accounts are required; a 6-digit code replaces the password.
export default function LoginEmail() {
  const { width } = useWindowDimensions();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [google, setGoogle] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = sending || google;

  async function continueWithGoogle() {
    if (busy) return;
    setGoogle(true);
    setError(null);
    const problem = await signInWithGoogle();
    // On success AuthProvider gets the session and the layout switches to the app by itself.
    setGoogle(false);
    if (problem && problem !== "cancelled") setError(problem);
  }

  async function submit() {
    if (busy) return;
    setSending(true);
    setError(null);
    const problem = await sendCode(email);
    setSending(false);
    if (problem) { setError(problem); return; }
    router.push({ pathname: "/login/code", params: { email: normalizeEmail(email) } });
  }

  return <FlowFrame>
    <View style={styles.body}>
      <Headline lines={["welcome", "to velo flow"]} />
      <View style={styles.art}><WelcomeMascot size={Math.min(width * 0.6, 240)} /></View>
      <View style={styles.form}>
        <TextInput value={email} onChangeText={text => { setEmail(text); setError(null); }}
          placeholder="your email" placeholderTextColor={colors.greyText}
          keyboardType="email-address" autoComplete="email" textContentType="emailAddress"
          autoCapitalize="none" autoCorrect={false} returnKeyType="send" enterKeyHint="send"
          onSubmitEditing={() => void submit()} editable={!busy} maxFontSizeMultiplier={2}
          accessibilityLabel="Email address" style={[styles.field, error && styles.fieldError]} />
        {error && <Txt variant="caption" color={colors.coralDeep} accessibilityRole="alert">{error}</Txt>}
        <Button label="send me a code" busy={sending} disabled={!email.trim() || google} onPress={() => void submit()} />
        <Txt variant="caption" color={colors.greyText} style={styles.center}>
          we&apos;ll email you a 6-digit code, no password needed
        </Txt>
        <Txt variant="caption" color={colors.greyText} style={[styles.center, styles.or]}>or</Txt>
        <Button variant="outline" label="continue with Google" busy={google} disabled={sending}
          onPress={() => void continueWithGoogle()} />
      </View>
    </View>
  </FlowFrame>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, gap: 16, paddingHorizontal: 8, paddingTop: 24, paddingBottom: 16 },
  art: { alignItems: "center" },
  form: { gap: 12 },
  field: { minHeight: 56, borderRadius: radius.pill, paddingHorizontal: 24, backgroundColor: colors.card,
    borderWidth: 1.5, borderColor: colors.line, fontFamily: fonts.bodyMedium, fontSize: 17, color: colors.ink },
  fieldError: { borderColor: colors.coralDeep },
  center: { textAlign: "center" },
  or: { paddingTop: 4 },
});
