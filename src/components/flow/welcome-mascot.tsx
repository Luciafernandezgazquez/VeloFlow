import { Image } from "expo-image";
import { useFocusEffect } from "expo-router";
import { useCallback } from "react";
import { StyleSheet } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";

export const waveLayers = {
  arm: require("@/assets/flow/wave-arm.svg"),
  body: require("@/assets/flow/wave-body.svg"),
};

export function WelcomeMascot({ size }: { size: number }) {
  const scale = size / 359;
  const jump = useSharedValue(0);
  const wave = useSharedValue(0);

  useFocusEffect(useCallback(() => {
    jump.set(withSequence(
      ReduceMotion.System,
      withTiming(4 * scale, { duration: 100 }),
      withTiming(-35 * scale, { duration: 240, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: 260, easing: Easing.in(Easing.quad) }),
      withTiming(-5 * scale, { duration: 100, easing: Easing.out(Easing.quad) }),
      withTiming(0, { duration: 130 }),
    ));
    wave.set(withSequence(
      ReduceMotion.System,
      withTiming(-12, { duration: 240 }),
      withTiming(16, { duration: 180 }),
      withTiming(-12, { duration: 180 }),
      withTiming(14, { duration: 180 }),
      withTiming(0, { duration: 210 }),
    ));

    return () => {
      cancelAnimation(jump);
      cancelAnimation(wave);
      jump.set(0);
      wave.set(0);
    };
  }, [jump, scale, wave]));

  const jumpStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: jump.get() }],
  }));
  const armStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${wave.get()}deg` }],
  }));

  return (
    <Animated.View pointerEvents="none" style={[{ width: size, height: 318 * scale }, jumpStyle]}>
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: [245 * scale, 133 * scale, 0] }, armStyle]}>
        <Image source={waveLayers.arm} style={StyleSheet.absoluteFill} accessible={false} />
      </Animated.View>
      <Image source={waveLayers.body} style={StyleSheet.absoluteFill} accessible={false} />
    </Animated.View>
  );
}
