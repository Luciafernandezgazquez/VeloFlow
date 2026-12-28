import { BricolageGrotesque_400Regular, BricolageGrotesque_800ExtraBold } from "@expo-google-fonts/bricolage-grotesque";
import {
  HankenGrotesk_400Regular, HankenGrotesk_500Medium, HankenGrotesk_600SemiBold, HankenGrotesk_700Bold,
} from "@expo-google-fonts/hanken-grotesk";
import { Image } from "expo-image";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { View } from "react-native";
import { useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { FlowLoading } from "@/components/flow/loading";
import { BottomNav } from "@/components/ui/bottom-nav";
import { waveLayers } from "@/components/flow/welcome-mascot";
import { colors } from "@/design/flow";
import { AuthProvider, useAuth } from "@/state/auth";
import { FavouritesProvider } from "@/state/favourites";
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
      <FavouritesProvider>
        <StatusBar style="dark" />
        <RootNavigator assetsReady={ready} />
      </FavouritesProvider>
    </StationsProvider>
  </SessionProvider></AuthProvider></GestureHandlerRootView>;
}

/** Logged out: only the login routes exist. Logged in: the app. Flipping the guard redirects by itself. */
function RootNavigator({ assetsReady }: { assetsReady: boolean }) {
  const { user, loading } = useAuth();
  // Keep the splash until fonts, artwork and the stored session are ready, so nothing flashes.
  if (!assetsReady || loading) return <FlowLoading />;
  // The bottom nav lives here, above the screens, so its active circle can glide between tabs.
  return <View style={{ flex: 1 }}><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
    <Stack.Protected guard={!user}>
      <Stack.Screen name="login" options={{ gestureEnabled: false }} />
    </Stack.Protected>
    <Stack.Protected guard={!!user}>
      <Stack.Screen name="index" />
      <Stack.Screen name="origin" />
      <Stack.Screen name="nearby" options={{ animation: "fade_from_bottom" }} />
      <Stack.Screen name="station/[id]" />
      <Stack.Screen name="favourites" />
      <Stack.Screen name="help" options={{ animation: "fade" }} />
      <Stack.Screen name="you" options={{ animation: "fade" }} />
      <Stack.Screen name="settings" />
      <Stack.Screen name="calendar" />
    </Stack.Protected>
  </Stack>{user && <BottomNav />}</View>;
}
