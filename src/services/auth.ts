import { isAuthError, isAuthRetryableFetchError } from "@supabase/supabase-js";
import { makeRedirectUri } from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { supabase } from "@/services/supabase";

export const CODE_LENGTH = 6;
/** Supabase lets one email request a new code once every 60 s. */
export const RESEND_SECONDS = 60;

export const messages = {
  invalidEmail: "That doesn't look like an email address. Check it and try again.",
  wrongCode: "That code is wrong or has expired. Check it, or send a new one.",
  offline: "No internet connection. Check your connection and try again.",
  tooMany: "Too many attempts. Wait a minute and try again.",
  notAuthorized: "This email can't receive codes yet. Supabase's built-in email only sends to the project team.",
  googleUnfinished: "Google login didn't finish. Try again, or use the email code.",
  notConfigured:"Login isn't set up in this build. Add the Supabase keys to .env.local and restart.",
  generic: "Something went wrong. Try again.",
} as const;

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(email));
}

/** Plain-words message for anything signInWithOtp / verifyOtp can throw or return. */
export function authErrorMessage(error: unknown, step: "send" | "verify"): string {
  if (isAuthRetryableFetchError(error)) return messages.offline;
  if (error instanceof TypeError && /network|fetch/i.test(error.message)) return messages.offline;
  if (!isAuthError(error)) return messages.generic;
  switch (error.code) {
    case "validation_failed":
    case "email_address_invalid":
      return messages.invalidEmail;
    case "otp_expired":
      return messages.wrongCode;
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return messages.tooMany;
    case "email_address_not_authorized":
      return messages.notAuthorized;
  }
  if (error.status === 429) return messages.tooMany;
  if (step === "verify" && /expired|invalid/i.test(error.message)) return messages.wrongCode;
  return messages.generic;
}

/** Emails a 6-digit code. Creates the account on first use. Returns an error message, or null on success. */
export async function sendCode(email: string): Promise<string | null> {
  if (!supabase) return messages.notConfigured;
  if (!isValidEmail(email)) return messages.invalidEmail;
  try {
    const { error } = await supabase.auth.signInWithOtp({ email: normalizeEmail(email), options: { shouldCreateUser: true } });
    return error ? authErrorMessage(error, "send") : null;
  } catch (error) {
    return authErrorMessage(error, "send");
  }
}

/** Reads the tokens Supabase puts in the redirect URL (`#access_token=…&refresh_token=…`, or `?error=…`). */
function paramsFromUrl(url: string): URLSearchParams {
  const params = new URLSearchParams();
  for (const part of [url.split("#")[1], url.split("#")[0]?.split("?")[1]]) {
    if (part) new URLSearchParams(part).forEach((value, name) => params.set(name, value));
  }
  return params;
}

/** Google login in an in-app browser (works in Expo Go, no native Google SDK).
 *  Returns an error message, null on success, or "cancelled" when the person closed the browser. */
export async function signInWithGoogle(): Promise<string | null | "cancelled"> {
  if (!supabase) return messages.notConfigured;
  try {
    // Expo Go: exp://<your computer>:8081/--/login · builds: myapp://login. Both must be allowed in Supabase.
    const redirectTo = makeRedirectUri({ path: "login" });
    if (__DEV__) console.log(`[auth] google redirect ${redirectTo}`);
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google", options: { redirectTo, skipBrowserRedirect: true },
    });
    if (error || !data.url) return error ? authErrorMessage(error, "send") : messages.googleUnfinished;

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== "success") return "cancelled";

    const params = paramsFromUrl(result.url);
    if (params.get("error")) return messages.googleUnfinished;
    const access_token = params.get("access_token");
    const refresh_token = params.get("refresh_token");
    // No tokens usually means the redirect URL isn't in Supabase's allow list.
    if (!access_token || !refresh_token) return messages.googleUnfinished;
    const { error: sessionError } = await supabase.auth.setSession({ access_token, refresh_token });
    return sessionError ? authErrorMessage(sessionError, "verify") : null;
  } catch (error) {
    return authErrorMessage(error, "send");
  }
}

/** Checks the code. On success the session is stored and AuthProvider sees the new user. */
export async function verifyCode(email: string, code: string): Promise<string | null> {
  if (!supabase) return messages.notConfigured;
  try {
    const { error } = await supabase.auth.verifyOtp({ email: normalizeEmail(email), token: code, type: "email" });
    return error ? authErrorMessage(error, "verify") : null;
  } catch (error) {
    return authErrorMessage(error, "verify");
  }
}
