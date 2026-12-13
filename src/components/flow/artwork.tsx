import { Image } from "expo-image";

// Mascot poses from Figma "MEET FLOW". Shown only at emotional moments — never on the map or list.
export const poses = {
  shrug: require("@/assets/flow/POSE_1.svg"),
  waving: require("@/assets/flow/POSE_2.svg"),
  running: require("@/assets/flow/POSE_3.svg"),
  happy: require("@/assets/flow/POSE_4.svg"),
  pointing: require("@/assets/flow/POSE_5.svg"),
  map: require("@/assets/flow/POSE_6.svg"),
  riding: require("@/assets/flow/POSE_7.svg"),
};

export type Pose = keyof typeof poses;

export function Mascot({ pose, size }: { pose: Pose; size: number }) {
  return <Image source={poses[pose]} contentFit="contain" accessible={false}
    style={{ width: size, height: size * 318 / 359 }} />;
}

export function Wordmark() {
  return <Image source={require("@/assets/flow/wordmark.svg")} accessible accessibilityLabel="VELO"
    contentFit="contain" style={{ width: 76, height: 33 }} />;
}
