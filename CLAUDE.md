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

- Routes: `src/app/` — `login/index` (email), `login/code` (6-digit code), `index` (choose mode), `origin` (location / preset), `nearby` (map + ranked list), `station/[id]`, `favourites` (with account + log out). `_layout.tsx` uses `Stack.Protected`: logged out → only `login/*`; logged in → the app. Keep the splash (`FlowLoading`) while the session loads.
- State: `src/state/` — `auth` (Supabase session checked with `getUser` at startup, `user`, `loading`, `signOut`; logged in = non-anonymous user with an email via the email code or Google; logs `[auth] …` in dev), `stations` (shared fetch, 60 s freshness, no polling), `session` (mode + origin, not persisted), `favourites` (per user in Supabase + device copy; merged on login, cleared on logout).
- Data: `src/services/` — parse and rank stations here, not in screens. `auth.ts` sends and checks codes, runs Google login (`signInWithGoogle`, redirect from `makeRedirectUri({ path: "login" })`), and turns Supabase errors into plain words; `supabase.ts` holds the client and favourites queries.
