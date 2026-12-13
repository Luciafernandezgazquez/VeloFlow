import { router } from "expo-router";
import Animated, { Easing, FadeInDown, useReducedMotion } from "react-native-reanimated";
import { FlowFrame } from "@/components/flow/frame";
import { NearbyBikes } from "@/components/flow/nearby-bikes";

const enterFromBelow = FadeInDown.withInitialValues({ opacity: 0.6, transform: [{ translateY: 36 }] })
  .duration(200).easing(Easing.out(Easing.quad));

export default function NearbyBikesScreen() {
  const reducedMotion = useReducedMotion();
  return <Animated.View style={{ flex: 1 }} entering={reducedMotion ? undefined : enterFromBelow}>
    <FlowFrame back={() => router.canGoBack() ? router.back() : router.replace("/selection/bike")}>
      <NearbyBikes />
    </FlowFrame>
  </Animated.View>;
}
