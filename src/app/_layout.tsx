import { BricolageGrotesque_400Regular, BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque";
import {
  HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold, HankenGrotesk_700Bold,
} from "@expo-google-fonts/hanken-grotesk";
import { Image } from "expo-image";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useReducedMotion } from "react-native-reanimated";
import { FlowLoading } from "@/components/flow/loading";
import { waveLayers } from "@/components/flow/welcome-mascot";
import { colors, motion } from "@/design/flow";
import { AuthProvider, useAuth } from "@/state/auth";
import { FavouritesProvider } from "@/state/favourites";
import { RidesProvider } from "@/state/rides";
import { SessionProvider } from "@/state/session";
import { StationsProvider } from "@/state/stations";

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    BricolageGrotesque_400Regular, BricolageGrotesque_800ExtraBold,
    HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold, HankenGrotesk_700Bold,
  });
  const [artReady, setArtReady] = useState(false);
  useEffect(() => {
    let active = true;
    // Show the splash only while preparing fonts and the welcome artwork, including on a cold launch.
    void Promise.allSettled(Object.values(waveLayers).map(async source => {
      const image = await Image.loadAsync(source);
      image.release();
    })).then(() => { if (active) setArtReady(true); });
    return () => { active = false; };
  }, []);
  // If fonts fail to load the app still works with system fonts.
  const ready = artReady && (fontsLoaded || !!fontError);

  return <GestureHandlerRootView style={{ flex: 1 }}><AuthProvider><SessionProvider>
    <StationsProvider>
      <FavouritesProvider><RidesProvider>
        <StatusBar style="dark" />
        <RootNavigator assetsReady={ready} />
      </RidesProvider></FavouritesProvider>
    </StationsProvider>
  </SessionProvider></AuthProvider></GestureHandlerRootView>;
}

/** Logged out: only the login routes exist. Logged in: the tabs, plus screens that open over them.
 *  Every change is the same 220 ms crossfade (instant with Reduce Motion). */
function RootNavigator({ assetsReady }: { assetsReady: boolean }) {
  const { user, loading } = useAuth();
  const reduceMotion = useReducedMotion();
  // Keep the splash until fonts, artwork and the stored session are ready, so nothing flashes.
  if (!assetsReady || loading) return <FlowLoading />;
  return <Stack screenOptions={{
    headerShown: false, contentStyle: { backgroundColor: colors.bg },
    animation: reduceMotion ? "none" : "fade", animationDuration: motion.duration,
  }}>
    <Stack.Protected guard={!user}>
      <Stack.Screen name="login" options={{ gestureEnabled: false }} />
    </Stack.Protected>
    <Stack.Protected guard={!!user}>
      <Stack.Screen name="(tabs)" />
      {/* Swipe back still works here, and fades like the rest instead of sliding. */}
      <Stack.Screen name="station/[id]" options={{ animationMatchesGesture: true }} />
      <Stack.Screen name="origin" options={{ animationMatchesGesture: true }} />
      <Stack.Screen name="settings" />
      <Stack.Screen name="calendar" />
      {/* End-ride sheet: the one screen that slides (native sheet, swipe down to close). */}
      <Stack.Screen name="ride/end" options={{
        presentation: "formSheet", animation: "default", sheetAllowedDetents: [0.75, 1], sheetGrabberVisible: true,
        sheetCornerRadius: 28, contentStyle: { backgroundColor: colors.bg },
      }} />
    </Stack.Protected>
  </Stack>;
}
