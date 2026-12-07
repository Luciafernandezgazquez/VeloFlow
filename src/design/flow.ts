import { Platform } from "react-native";

export const colors = {
  coral: "#C7615B",
  mint: "#BED7D2",
  cream: "#FAF6EC",
  grey: "#5C5C5C",
  white: "#FFFFFF",
  ink: "#171314",
  line: "#DAD4C8",
};

// Temporary system faces. Swap these family names after loading licensed fonts.
export const fonts = {
  display: Platform.select({ ios: "Helvetica Neue", android: "sans-serif-black", default: "Arial" }),
  body: Platform.select({ ios: "Helvetica Neue", android: "sans-serif", default: "Arial" }),
};

export const space = { small: 8, medium: 16, gutter: 24, large: 32 };

export const modes = {
  bike: { label: "I need a bike", title: "Bike mode", description: "You’re looking for a bicycle to pick up.", pose: "riding" },
  spot: { label: "I need a spot", title: "Spot mode", description: "You’re looking for an empty dock to return your bicycle.", pose: "map" },
} as const;

export type TravelMode = keyof typeof modes;
