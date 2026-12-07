import { Image } from "expo-image";

export const poses = {
  waving: require("@/assets/flow/POSE_2.svg"),
  map: require("@/assets/flow/POSE_6.svg"),
  riding: require("@/assets/flow/POSE_7.svg"),
};

export function Mascot({ pose, size }: { pose: keyof typeof poses; size: number }) {
  return <Image source={poses[pose]} contentFit="contain" accessible={false}
    style={{ width: size, height: size * 318 / 359 }} />;
}

export function Wordmark() {
  return <Image source={require("@/assets/flow/wordmark.svg")} accessible accessibilityLabel="VELO"
    contentFit="contain" style={{ width: 76, height: 33 }} />;
}
