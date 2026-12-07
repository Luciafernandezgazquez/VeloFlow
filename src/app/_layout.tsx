import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { FlowLoading } from "@/components/flow/loading";
import { poses } from "@/components/flow/artwork";
import { colors } from "@/design/flow";

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let active = true;
    // Show FLOW only while preparing the welcome artwork, including on a cold launch.
    void Image.loadAsync(poses.waving).then(image => image.release()).catch(() => {
      // The welcome screen can still render the bundled asset normally.
    }).finally(() => { if (active) setReady(true); });
    return () => { active = false; };
  }, []);
  return <>
    <StatusBar style="dark" />
    {ready ? <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.cream } }} />
      : <FlowLoading />}
  </>;
}
