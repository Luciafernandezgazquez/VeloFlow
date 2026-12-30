// Design tokens — mirror the Figma "SCREEN PLAN v2 — bold & typographic" variables and text styles.
// Grey background, flat colour blocks, black text on every colour. Bike mode = terracotta, spot mode = mint.

import { Easing as NavEasing } from "react-native";
import { Easing } from "react-native-reanimated";

/** One motion style for the whole app: short, calm, ease-out. Use these for every transition.
 *  `easing` is for reanimated; `navEasing` for React Navigation transition specs (tabs). */
export const motion = {
  duration: 220,
  easing: Easing.out(Easing.cubic),
  navEasing: NavEasing.out(NavEasing.cubic),
} as const;

export const colors = {
  bg: "#EDEDEA", // v2/bg — every screen
  card: "#F7F7F5", // v2/card — neutral cards, dock, buttons
  greyText: "#74746F", // v2/grey-text — second line of headlines, captions (4.2:1 on bg)
  line: "#C9C9C4",
  dayPast: "#D6D6D2", // calendar: a past day without rides
  coral: "#C7615B", // brand/terracotta — bike mode
  coralDeep: "#A8463F", // brand/terracotta-deep — small terracotta text
  mint: "#BED7D2", // brand/mint — spot mode
  mintDeep: "#3F6F66",
  lilac: "#B8A8F4", // accent/lilac
  yellow: "#EDF07C", // accent/yellow
  sand: "#D6CCBF", // accent/sand
  ink: "#262626", // text/ink
  white: "#FFFFFF",
  // Kept for older components.
  cream: "#FAF6EC",
  grey: "#5C5C5C",
  mapLand: "#EFEFEC",
};

// Loaded in src/app/_layout.tsx with @expo-google-fonts.
// Never combine these with `fontWeight`: on Android a custom family plus a weight can fall back to the system font.
export const fonts = {
  display: "BricolageGrotesque_800ExtraBold",
  number: "BricolageGrotesque_400Regular",
  body: "HankenGrotesk_400Regular",
  bodyMedium: "HankenGrotesk_500Medium",
  bodySemiBold: "HankenGrotesk_600SemiBold",
  bodyBold: "HankenGrotesk_700Bold",
};

export const space = { xsmall: 4, small: 8, medium: 16, gutter: 24, large: 32 };
export const radius = { small: 18, card: 30, large: 34, pill: 999 };
/** Stacked cards overlap by this much (Figma: 28 px). */
export const STACK_OVERLAP = 28;

export type TravelMode = "bike" | "spot";

export const modes = {
  bike: {
    title: ["bikes", "near you"],
    unit: "bikes",
    unitOne: "bike",
    dial: "bikes",
    ready: "bikes ready",
    surface: colors.coral,
    /** Second headline line on the mode colour. */
    accentText: colors.white,
    // Rank colours: A takes the mode colour, then accents.
    ranks: [colors.coral, colors.lilac, colors.yellow, colors.sand, colors.white],
  },
  spot: {
    title: ["free docks", "near you"],
    unit: "free docks",
    unitOne: "free dock",
    dial: "docks",
    ready: "docks free",
    surface: colors.mint,
    accentText: colors.greyText,
    ranks: [colors.mint, colors.lilac, colors.yellow, colors.sand, colors.white],
  },
} as const;

/** Favourites use accent colours only, so they read as "yours". */
export const favouriteColors = [colors.lilac, colors.yellow, colors.sand, colors.white];

export const LETTERS = ["A", "B", "C", "D", "E"];

export function otherMode(mode: TravelMode): TravelMode {
  return mode === "bike" ? "spot" : "bike";
}
