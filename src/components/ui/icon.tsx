import { SymbolView } from "expo-symbols";
import { colors } from "@/design/flow";

// SF Symbols on iOS, Material Symbols on Android and web — chunky and rounded like the mascot's line.
const names = {
  bike: { ios: "bicycle", android: "directions_bike", web: "directions_bike" },
  spot: { ios: "parkingsign.circle", android: "local_parking", web: "local_parking" },
  back: { ios: "chevron.left", android: "arrow_back", web: "arrow_back" },
  forward: { ios: "arrow.right", android: "arrow_forward", web: "arrow_forward" },
  chevronDown: { ios: "chevron.down", android: "expand_more", web: "expand_more" },
  chevron: { ios: "chevron.right", android: "chevron_right", web: "chevron_right" },
  heart: { ios: "heart", android: "favorite_border", web: "favorite_border" },
  heartFill: { ios: "heart.fill", android: "favorite", web: "favorite" },
  location: { ios: "location.fill", android: "near_me", web: "near_me" },
  pin: { ios: "mappin", android: "location_on", web: "location_on" },
  clock: { ios: "clock", android: "schedule", web: "schedule" },
  refresh: { ios: "arrow.clockwise", android: "refresh", web: "refresh" },
  plus: { ios: "plus", android: "add", web: "add" },
  minus: { ios: "minus", android: "remove", web: "remove" },
  recenter: { ios: "scope", android: "my_location", web: "my_location" },
  directions: { ios: "arrow.triangle.turn.up.right.diamond.fill", android: "directions", web: "directions" },
} as const;

export type IconName = keyof typeof names;

export function Icon({ name, size = 22, color = colors.ink }: { name: IconName; size?: number; color?: string }) {
  return <SymbolView name={names[name]} size={size} tintColor={color} weight="semibold" accessible={false} />;
}
