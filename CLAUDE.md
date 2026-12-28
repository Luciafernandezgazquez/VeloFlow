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
- Navigation (Figma "navigation · home nav & top nav"):
  - **Bottom nav** (`components/ui/bottom-nav.tsx`, rendered once in `_layout.tsx` so the active circle can glide): ink pill bar, tabs favourites · home · help · you. Inactive icons white, no labels. The active tab rises onto a circle above the bar with a small white label; only the active tab has a label.
  - Circle colour = where you are: home white (ink icon), bikes terracotta, docks mint, favourites lilac, help yellow, you sand.
  - The second tab is the house everywhere except Nearby, where it is the bike or the P; tapping it there switches bikes ↔ docks. Tabs use `router.dismissTo`, so they never stack copies.
  - Shown on `/`, `nearby`, `favourites`, `help`, `you`, `settings`, `calendar` (no active tab on the last two). Hidden on station detail, origin and login. Leave `NAV_SPACE` under scroll content.
  - **Top nav** (`components/ui/top-nav.tsx`, via `FlowFrame nav`): settings gear (dotted circle) · `velo` wordmark · calendar (dotted circle). The open panel's circle turns solid ink with a white icon; tapping it again closes it.
  - Nav icons are the filled SVGs in `assets/nav/` (ink + `-white` versions) via `NavIcon`. Don't use SF/Material symbols for them.
  - Change starting point: tap the "from … · updated …" caption on Nearby.
- Mascot only on welcome, location, empty and error screens. Never on the map or the list.
- Animations use react-native-reanimated with `ReduceMotion.System`.

## Structure

- Routes: `src/app/` — `login/index` (continue with Google), `index` (choose mode), `origin` (location / preset), `nearby` (map + ranked list), `station/[id]`, `favourites`, `help` (how it works), `you` (account + log out), `settings` and `calendar` (placeholders, opened from the top nav). `_layout.tsx` uses `Stack.Protected`: logged out → only `login/*`; logged in → the app. Keep the splash (`FlowLoading`) while the session loads.
- State: `src/state/` — `auth` (Supabase session checked with `getUser` at startup, `user`, `loading`, `signOut`; logged in = non-anonymous user with an email who signed in with Google; logs `[auth] …` in dev), `stations` (shared fetch, 60 s freshness, no polling), `session` (mode + origin, not persisted), `favourites` (per user in Supabase + device copy; merged on login, cleared on logout).
- Data: `src/services/` — parse and rank stations here, not in screens. `auth.ts` runs Google login (`signInWithGoogle`, `prompt: "select_account"`, redirect from `makeRedirectUri({ path: "login" })`) and turns Supabase errors into plain words; `supabase.ts` holds the client and favourites queries.
