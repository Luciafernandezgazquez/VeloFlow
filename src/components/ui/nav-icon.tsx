import { Image } from "expo-image";

// Filled icon set from the Figma "navigation" frame (assets/nav). Ink and white versions,
// so no tinting is needed. The calendar dot is the background colour (#EDEDEA) in both.
const sources = {
  favourites: { ink: require("@/assets/nav/favourites.svg"), white: require("@/assets/nav/favourites-white.svg") },
  home: { ink: require("@/assets/nav/home.svg"), white: require("@/assets/nav/home-white.svg") },
  bike: { ink: require("@/assets/nav/bike.svg"), white: require("@/assets/nav/bike-white.svg") },
  dock: { ink: require("@/assets/nav/dock.svg"), white: require("@/assets/nav/dock-white.svg") },
  help: { ink: require("@/assets/nav/help.svg"), white: require("@/assets/nav/help-white.svg") },
  you: { ink: require("@/assets/nav/you.svg"), white: require("@/assets/nav/you-white.svg") },
  settings: { ink: require("@/assets/nav/settings.svg"), white: require("@/assets/nav/settings-white.svg") },
  calendar: { ink: require("@/assets/nav/calendar.svg"), white: require("@/assets/nav/calendar-white.svg") },
};

export type NavIconName = keyof typeof sources;

export function NavIcon({ name, size = 22, tone = "ink" }: { name: NavIconName; size?: number; tone?: "ink" | "white" }) {
  return <Image source={sources[name][tone]} style={{ width: size, height: size }} accessible={false} />;
}
