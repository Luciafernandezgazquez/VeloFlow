import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Button, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../utils/supabase";
import { openGoogleSignIn, prepareGoogleSignIn } from "../utils/google-auth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const pending = useRef(false);
  const [googleRequest, setGoogleRequest] = useState<Awaited<ReturnType<typeof prepareGoogleSignIn>> | null>(null);
  const [googleError, setGoogleError] = useState(false);
  const [googleAttempt, setGoogleAttempt] = useState(0);

  // Prepare before the press so web browsers can open the popup immediately.
  useEffect(() => {
    let active = true;
    setGoogleError(false);
    void prepareGoogleSignIn().then((request) => {
      if (active) setGoogleRequest(request);
    }).catch(() => {
      if (active) setGoogleError(true);
    });
    return () => { active = false; };
  }, [googleAttempt]);

  async function continueWithGoogle() {
    if (pending.current || !googleRequest) return;
    pending.current = true;
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      const completed = await openGoogleSignIn(googleRequest);
      if (!completed) setMessage("Google login cancelled. You can try again.");
      // setSession triggers the auth listener; protected routes show the app.
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Google login failed. Please try again.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  async function submit(signUp: boolean) {
    if (pending.current) return;
    setError(null);
    setMessage(null);
    const address = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address) || !password) {
      setError("Enter a valid email address and your password.");
      return;
    }
    pending.current = true;
    setBusy(true);
    try {
      const credentials = { email: address, password };
      const { data, error: authError } = signUp
        ? await supabase.auth.signUp(credentials)
        : await supabase.auth.signInWithPassword(credentials);
      if (authError) {
        setError(authError.code === "invalid_credentials"
          ? "Login failed. Check your email and password."
          : authError.code === "email_not_confirmed"
            ? "Confirm your email using the link in your inbox, then log in."
            : `${signUp ? "Sign-up" : "Login"} failed: ${authError.message}`);
      } else if (signUp && !data.session) {
        setPassword("");
        setMessage("Check your inbox for a confirmation email. Confirm your address, then log in.");
      }
    } catch {
      setError("Could not connect. Check your internet connection and try again.");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text accessibilityRole="header" style={styles.title}>VELO</Text>
          <Text style={styles.subtitle}>Log in to find your next ride.</Text>
          <Text style={styles.label}>Email</Text>
          <TextInput accessibilityLabel="Email" style={styles.input} value={email} onChangeText={setEmail}
            autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email"
            editable={!busy} placeholder="you@example.com" placeholderTextColor="#666666" />
          <Text style={styles.label}>Password</Text>
          <TextInput accessibilityLabel="Password" style={styles.input} value={password} onChangeText={setPassword}
            secureTextEntry autoCapitalize="none" autoCorrect={false} autoComplete="current-password"
            editable={!busy} onSubmitEditing={() => void submit(false)} returnKeyType="go" />
          {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
          {message && <Text accessibilityLiveRegion="polite" style={styles.message}>{message}</Text>}
          {busy && <ActivityIndicator accessibilityLabel="Authenticating" />}
          <View style={styles.action}><Button title="Log in" disabled={busy} onPress={() => void submit(false)} /></View>
          <View style={styles.action}><Button title="Sign up" disabled={busy} onPress={() => void submit(true)} /></View>
          <View style={styles.action}><Button title="Continue with Google" disabled={busy || !googleRequest}
            onPress={() => void continueWithGoogle()} /></View>
          {googleError && <View>
            <Text accessibilityRole="alert" style={styles.error}>Could not prepare Google login.</Text>
            <Button title="Retry Google setup" disabled={busy} onPress={() => setGoogleAttempt((value) => value + 1)} />
          </View>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f7f7f5" },
  content: { flexGrow: 1, justifyContent: "center", padding: 24, width: "100%", maxWidth: 480, alignSelf: "center" },
  title: { fontSize: 40, fontWeight: "800", color: "#171717" },
  subtitle: { fontSize: 18, color: "#444444", marginBottom: 28 },
  label: { fontSize: 16, color: "#171717", marginBottom: 8 },
  input: { backgroundColor: "white", color: "#171717", borderWidth: 1, borderColor: "#777777", borderRadius: 10, padding: 14, fontSize: 17, marginBottom: 20 },
  error: { color: "#a11919", fontSize: 16, marginBottom: 16 },
  message: { color: "#225522", fontSize: 16, marginBottom: 16 },
  action: { marginTop: 12, minHeight: 48, justifyContent: "center" },
});
