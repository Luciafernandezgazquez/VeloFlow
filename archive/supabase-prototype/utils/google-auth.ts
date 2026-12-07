import { makeRedirectUri } from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { supabase } from "./supabase";

// Completes the popup on web when Google returns to /login.
WebBrowser.maybeCompleteAuthSession();

export function getGoogleRedirectUri() {
  return makeRedirectUri({ scheme: "myapp", path: "login" });
}

export async function prepareGoogleSignIn() {
  const redirectTo = getGoogleRedirectUri();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;
  if (!data.url) throw new Error("Google login is unavailable. Please try again.");
  return { url: data.url, redirectTo };
}

export async function setSessionFromRedirect(url: string, redirectTo: string) {
  const callback = new URL(url);
  const expected = new URL(redirectTo);
  if (callback.protocol !== expected.protocol || callback.host !== expected.host ||
      callback.pathname !== expected.pathname) {
    throw new Error("Google returned an unexpected login URL. Please try again.");
  }
  // Supabase's implicit OAuth flow returns tokens in the URL fragment.
  const params = new URLSearchParams(callback.hash.slice(1));
  const query = callback.searchParams;
  if (params.has("error") || query.has("error") || params.has("error_code") || query.has("error_code")) {
    throw new Error("Google login was not completed. Please try again.");
  }
  const access_token = params.get("access_token");
  const refresh_token = params.get("refresh_token");
  if (!access_token || !refresh_token) {
    throw new Error("Google did not return a complete session. Please try again.");
  }
  const { data, error } = await supabase.auth.setSession({ access_token, refresh_token });
  if (error) throw new Error("Could not save your Google session. Please try again.");
  if (!data.session) throw new Error("Google login did not create a session. Please try again.");
}

export async function openGoogleSignIn(request: Awaited<ReturnType<typeof prepareGoogleSignIn>>) {
  const result = await WebBrowser.openAuthSessionAsync(request.url, request.redirectTo);
  if (result.type !== "success") return false;
  await setSessionFromRedirect(result.url, request.redirectTo);
  return true;
}
