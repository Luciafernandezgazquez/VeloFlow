import { router, useLocalSearchParams } from "expo-router";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, TextInput, View } from "react-native";
import { FlowFrame } from "@/components/flow/frame";
import { Button } from "@/components/ui/button";
import { Headline, Txt } from "@/components/ui/text";
import { colors, fonts, radius } from "@/design/flow";
import { CODE_LENGTH, RESEND_SECONDS, sendCode, verifyCode } from "@/services/auth";

// Login 2 · Code. One hidden input drives six boxes: typing advances, a pasted or autofilled code fills them all.
export default function LoginCode() {
  const { email = "" } = useLocalSearchParams<{ email?: string }>();
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [code, setCode] = useState("");
  const [focused, setFocused] = useState(true);
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  // The first code was sent just before this screen opened.
  const [sentAt, setSentAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const wait = Math.max(0, Math.ceil(RESEND_SECONDS - (now - sentAt) / 1000));

  useEffect(() => {
    if (wait === 0) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [wait]);

  const back = () => router.canGoBack() ? router.back() : router.replace("/login");

  async function submit(value = code) {
    if (checking || value.length !== CODE_LENGTH) return;
    setChecking(true);
    setError(null);
    setNotice(null);
    const problem = await verifyCode(email, value);
    // On success AuthProvider gets the session and the layout switches to the app by itself.
    if (problem) {
      setChecking(false);
      setError(problem);
      setCode("");
      input.current?.focus();
    }
  }

  function change(text: string) {
    const digits = text.replace(/\D/g, "").slice(0, CODE_LENGTH);
    setCode(digits);
    setError(null);
    if (digits.length === CODE_LENGTH) void submit(digits);
  }

  async function resend() {
    setResending(true);
    setError(null);
    setNotice(null);
    const problem = await sendCode(email);
    setResending(false);
    if (problem) { setError(problem); return; }
    setSentAt(Date.now());
    setNow(Date.now());
    setCode("");
    setNotice("New code sent. Older codes no longer work.");
  }

  return <FlowFrame back={back}>
    <View style={styles.body}>
      <View style={styles.intro}>
        <Headline lines={["check your", "inbox"]} />
        <Txt color={colors.greyText}>We sent a 6-digit code to <Txt variant="label">{email}</Txt>.</Txt>
      </View>

      <Pressable accessible={false} onPress={() => input.current?.focus()} style={styles.boxes}>
        {Array.from({ length: CODE_LENGTH }, (_, i) => {
          const current = focused && i === Math.min(code.length, CODE_LENGTH - 1);
          return <View key={i} style={[styles.box, current && styles.boxCurrent, error && styles.boxError]}>
            <Txt style={styles.digit} maxFontSizeMultiplier={1.2}>{code[i] ?? ""}</Txt>
          </View>;
        })}
        <TextInput ref={input} value={code} onChangeText={change} autoFocus
          keyboardType="number-pad" inputMode="numeric" textContentType="oneTimeCode" autoComplete="one-time-code"
          maxLength={CODE_LENGTH} caretHidden editable={!checking}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          accessibilityLabel={`${CODE_LENGTH}-digit code${code ? `, ${code.length} entered` : ""}`}
          style={styles.hiddenInput} />
      </Pressable>

      {error && <Txt variant="caption" color={colors.coralDeep} accessibilityRole="alert">{error}</Txt>}
      {notice && <Txt variant="caption" color={colors.greyText} accessibilityLiveRegion="polite">{notice}</Txt>}

      <View style={styles.actions}>
        <Button label="log in" busy={checking} disabled={code.length !== CODE_LENGTH} onPress={() => void submit()} />
        <Button variant="outline" label={wait > 0 ? `send a new code (${wait} s)` : "send a new code"}
          busy={resending} disabled={wait > 0 || checking} onPress={() => void resend()} />
        <Pressable accessibilityRole="link" onPress={back} hitSlop={8} style={styles.link}>
          <Txt variant="label">use a different email</Txt>
        </Pressable>
      </View>
    </View>
  </FlowFrame>;
}

const styles = StyleSheet.create({
  body: { flexGrow: 1, gap: 20, paddingHorizontal: 8, paddingBottom: 16 },
  intro: { gap: 10 },
  boxes: { flexDirection: "row", gap: 8 },
  box: { flex: 1, height: 72, borderRadius: radius.small, backgroundColor: colors.card,
    borderWidth: 1.5, borderColor: colors.line, alignItems: "center", justifyContent: "center" },
  boxCurrent: { borderWidth: 2.5, borderColor: colors.ink },
  boxError: { borderColor: colors.coralDeep },
  digit: { fontFamily: fonts.number, fontSize: 40, lineHeight: 46, color: colors.ink },
  // Covers the boxes so taps, long-press paste and the iOS code suggestion all reach it.
  hiddenInput: { ...StyleSheet.absoluteFill, opacity: 0.02, color: "transparent" },
  actions: { gap: 10, paddingTop: 4 },
  link: { minHeight: 48, alignItems: "center", justifyContent: "center" },
});
