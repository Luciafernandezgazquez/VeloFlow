import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { FlowLoading } from "@/components/flow/loading";
import { waveLayers } from "@/components/flow/welcome-mascot";
import { colors } from "@/design/flow";

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    // Show FLOW only while preparing the welcome artwork, including on a cold launch.
    void Promise.allSettled(Object.values(waveLayers).map(async source => {
      const image = await Image.loadAsync(source);
      image.release();
    })).then(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);
  return <>
    <StatusBar style="dark" />
    {ready ? <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.cream } }}>
      <Stack.Screen name="nearby-bikes" options={{ animation: "none" }} />
      <Stack.Screen name="selection/[mode]" options={{ animation: "none" }} />
    </Stack>
      : <FlowLoading />}
  </>;
}
