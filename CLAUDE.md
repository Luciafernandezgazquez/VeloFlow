@AGENTS.md
@PLAN.md

## Design rules (Figma "SCREEN PLAN v1", page WIREFRAMES)

- Tokens live in `src/design/flow.ts`. Use them; never hard-code colours or fonts in screens.
- Mode is colour: bike = terracotta (`coral` surfaces, `coralDeep` for buttons and small text), spot = mint (`mint` surfaces with ink text, `mintDeep` for buttons).
- Fonts: Bricolage Grotesque ExtraBold for display text, Hanken Grotesk for body. Use the `Txt` component variants (`number`, `hero`, `title`, `subtitle`, `body`, `label`, `caption`). Never add `fontWeight` to a custom font family.
- Headlines are lowercase, like the logo. Copy is short, warm and clear.
- The availability number is the hero of every station view.
- The mascot (`Mascot` poses) appears only at emotional moments: welcome, permission, empty, error. Never on the map or the list.
- Radius 24–32 on cards and sheets, pill buttons, minimum touch target 48 px.
- Animations use react-native-reanimated with `ReduceMotion.System`.

## Structure

- Routes: `src/app/` — `index` (choose mode), `origin` (location / preset), `nearby` (map + ranked list), `station/[id]`, `favourites`.
- State: `src/state/` — `stations` (shared fetch, 60 s freshness, no polling), `session` (mode + origin, not persisted), `favourites` (AsyncStorage; mirrors to Supabase when anonymous sign-in works).
- Data: `src/services/` — parse and rank stations here, not in screens.
