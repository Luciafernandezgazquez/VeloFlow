// Design tokens — mirror the Figma "SCREEN PLAN v1" variables and text styles.
// Bike mode = terracotta, spot mode = mint. The mode colour tints the whole flow.

export const colors = {
  cream: "#FAF6EC", // bg/cream — every screen
  coral: "#C7615B", // brand/terracotta — bike mode, large text and shapes only (3.7:1 on cream)
  coralDeep: "#A8463F", // brand/terracotta-deep — small terracotta text, buttons with white text
  mint: "#BED7D2", // brand/mint — spot mode surfaces (ink text on top, never grey)
  mintDeep: "#3F6F66", // brand/mint-deep — spot-mode buttons and small accents
  ink: "#262626", // text/ink — headlines and main text
  grey: "#5C5C5C", // text/grey — secondary text
  white: "#FFFFFF",
  line: "#E4DCCB",
  mapLand: "#EFE8D8",
  mapWater: "#CFE0E3",
  mapPark: "#DCE9E4",
};

// Loaded in src/app/_layout.tsx with @expo-google-fonts.
// Do not combine these with `fontWeight`: on Android a custom family plus a weight can fall back to the system font.
export const fonts = {
  display: "BricolageGrotesque_800ExtraBold",
  body: "HankenGrotesk_400Regular",
  bodyMedium: "HankenGrotesk_500Medium",
  bodySemiBold: "HankenGrotesk_600SemiBold",
  bodyBold: "HankenGrotesk_700Bold",
};

export const space = { xsmall: 4, small: 8, medium: 16, gutter: 24, large: 32 };
export const radius = { small: 18, card: 24, large: 32, pill: 999 };

export type TravelMode = "bike" | "spot";

export const modes = {
  bike: {
    label: "i need a bike",
    unit: "bikes",
    unitOne: "bike",
    listTitle: "bikes near you",
    sortCaption: "closest stations with bikes",
    emptyTitle: "no bikes free right now",
    pose: "riding",
    // Large surfaces (cards, hero count) use coral; buttons and small text use the deep shade.
    surface: colors.coral,
    strong: colors.coralDeep,
    onSurface: colors.white,
    onStrong: colors.white,
  },
  spot: {
    label: "i need a spot",
    unit: "free docks",
    unitOne: "free dock",
    listTitle: "free docks near you",
    sortCaption: "closest stations with free docks",
    emptyTitle: "no free docks right now",
    pose: "map",
    surface: colors.mint,
    strong: colors.mintDeep,
    onSurface: colors.ink,
    onStrong: colors.white,
  },
} as const;

export function otherMode(mode: TravelMode): TravelMode {
  return mode === "bike" ? "spot" : "bike";
}
