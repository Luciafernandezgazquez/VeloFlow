import { isAuthError, isAuthRetryableFetchError } from "@supabase/supabase-js";
import { makeRedirectUri } from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { supabase } from "@/services/supabase";

export const messages = {
  offline: "No internet connection. Check your connection and try again.",
  tooMany: "Too many attempts. Wait a minute and try again.",
  googleUnfinished: "Google login didn't finish. Try again.",
  notConfigured: "Login isn't set up in this build. Add the Supabase keys to .env.local and restart.",
  generic: "Something went wrong. Try again.",
} as const;

/** Plain-words message for anything the Google login can throw or return. */
export function authErrorMessage(error: unknown): string {
  if (isAuthRetryableFetchError(error)) return messages.offline;
  if (error instanceof TypeError && /network|fetch/i.test(error.message)) return messages.offline;
  if (!isAuthError(error)) return messages.generic;
  if (error.code === "over_request_rate_limit" || error.status === 429) return messages.tooMany;
  return messages.generic;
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
      provider: "google",
      options: {
        redirectTo,
        skipBrowserRedirect: true,
        // Always show Google's "Choose an account" page, so after logging out you can pick another account.
        queryParams: { prompt: "select_account" },
      },
    });
    if (error || !data.url) return error ? authErrorMessage(error) : messages.googleUnfinished;

    const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
    if (result.type !== "success") return "cancelled";

    const params = paramsFromUrl(result.url);
    if (params.get("error")) return messages.googleUnfinished;
    const access_token = params.get("access_token");
    const refresh_token = params.get("refresh_token");
    // No tokens usually means the redirect URL isn't in Supabase's allow list.
    if (!access_token || !refresh_token) return messages.googleUnfinished;
    const { error: sessionError } = await supabase.auth.setSession({ access_token, refresh_token });
    return sessionError ? authErrorMessage(sessionError) : null;
  } catch (error) {
    return authErrorMessage(error);
  }
}
