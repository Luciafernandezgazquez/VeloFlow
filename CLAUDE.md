@AGENTS.md
@PLAN.md

## Design rules (Figma "SCREEN PLAN v2 — bold & typographic", page WIREFRAMES)

- Tokens live in `src/design/flow.ts`. Use them; never hard-code colours or fonts in screens.
- Grey `bg` background, flat colour blocks, black (`ink`) text on every colour.
- Mode is colour: bike = terracotta (`coral`), spot = `mint`. Station rank A takes the mode colour, then lilac, yellow, sand, white (`modes[mode].ranks`). Favourites use accents only.
- Two-tone headlines with `Headline` (line 1 ink, line 2 grey). Bricolage ExtraBold for titles, Bricolage Regular for big numbers (`number`, `numberXL`), Hanken Grotesk for small text. Never add `fontWeight` to a custom font.
- The count is the hero: huge, bottom-right. Heavy `Arrow` points toward the station (`bearingDegrees`).
- Letters link map pins to cards (pin A = card A). Cards stack with `StationCard`, overlapping by `STACK_OVERLAP`.
- One black `Button` (dark) per screen for the main action; `CircleButton` (dotted) for the rest.
- The `Dock` (favourites · mode dial · starting point) floats at the bottom; leave `DOCK_SPACE` under scroll content.
- Mascot only on welcome, location, empty and error screens. Never on the map or the list.
- Animations use react-native-reanimated with `ReduceMotion.System`.

## Structure

- Routes: `src/app/` — `index` (choose mode), `origin` (location / preset), `nearby` (map + ranked list), `station/[id]`, `favourites`.
- State: `src/state/` — `stations` (shared fetch, 60 s freshness, no polling), `session` (mode + origin, not persisted), `favourites` (AsyncStorage; mirrors to Supabase when anonymous sign-in works).
- Data: `src/services/` — parse and rank stations here, not in screens.
