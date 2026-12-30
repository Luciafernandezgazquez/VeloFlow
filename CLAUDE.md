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
  - **Bottom nav** (`components/ui/bottom-nav.tsx`, the `tabBar` of `(tabs)/_layout.tsx`): ink pill bar, always four slots: favourites · home · help · you. Inactive icons white, no labels. The active tab rises onto a circle above the bar (always `bg` with an ink icon, on every tab) with a small white label; only the active tab has a label. On a tab change the old circle sinks while the new one rises (220 ms).
  - The second slot is the house everywhere except Nearby, where it is the bike or the P (it never disappears); tapping it there switches bikes ↔ docks, and only colours and numbers crossfade. Tapping any other open tab does nothing. Tabs keep their screen and scroll position.
  - Shown on the four tabs (Home and Nearby included). The calendar is a hidden tab (bar visible, no active slot). Station detail, origin, settings and login open over the tabs without the bar. Tabs use `backBehavior="initialRoute"` (Android back → Home). Leave `useNavSpace()` (NAV_SPACE, plus the ride banner while riding) under scroll content.
  - **Top nav** (`components/ui/top-nav.tsx`, via `FlowFrame nav`): settings gear (dotted circle) · `velo` wordmark · calendar (dotted circle). The open panel's circle turns solid ink with a white icon; tapping it again closes it.
  - Nav icons are the filled SVGs in `assets/nav/` (ink + `-white` versions) via `NavIcon`. Don't use SF/Material symbols for them.
  - Change starting point: tap the "from … · updated …" caption on Nearby.
- Mascot only on welcome, location, empty and error screens. Never on the map or the list.
- Motion (`motion` in `src/design/flow.ts`): 220 ms, `Easing.out(Easing.cubic)`, for everything. Use `motion.easing` with reanimated and `motion.navEasing` in navigation transition specs.
  - Every screen change is the same crossfade: opacity only, no slides, no bounce (native stacks `animation: "fade"` + `animationDuration`; tabs `animation: "fade"` + timing spec). Swipe back on station detail, origin and Nearby still works and fades (`animationMatchesGesture`).
  - No entrance animations on content (cards, mode blocks, state messages). The only in-screen ones: the waving mascot, the big number on station detail, the bottom-nav circles, and Nearby's crossfade when the mode changes.
  - Use react-native-reanimated with `ReduceMotion.System`. With Reduce Motion on, navigators use `animation: "none"` (`useReducedMotion()`), so screen changes are instant.

## Structure

- Routes (`src/app/`):
  ```
  _layout.tsx            root Stack, Stack.Protected (logged out → only login/*; logged in → the rest); splash (FlowLoading) while the session loads
  login/index            continue with Google
  (tabs)/_layout.tsx     Tabs with BottomNav as tabBar; opens on (home)
    favourites           saved stations
    (home)/_layout.tsx   small Stack: index → nearby
      index              choose mode
      nearby             map + ranked list
    help                 how it works
    you                  account + log out
    calendar/_layout.tsx hidden tab (see below): small Stack, same 220 ms fade
      index              month
      [date]             one day (YYYY-MM-DD), back circle in place of the settings button
  station/[id]           over the tabs, swipe back
  origin                 location / preset, over the tabs; picking one goes back (Home then continues to Nearby)
  ride/end               end-ride sheet (native formSheet, the one screen that slides): 5 nearest stations with free docks
  settings               your Velo plan (for cost estimates), opened from the top nav
  (tabs)/calendar/       hidden tab, opened from the top nav: ride days per month and per day (Europe/Brussels days)
  ```
- State: `src/state/` — `auth` (Supabase session checked with `getUser` at startup, `user`, `loading`, `signOut`; logged in = non-anonymous user with an email who signed in with Google; logs `[auth] …` in dev), `stations` (shared fetch, 60 s freshness, no polling), `session` (mode + origin, not persisted), `favourites` (per user in Supabase + device copy; merged on login, cleared on logout), `rides` (active ride + unsaved rides on the device per user, retried when the app opens; the Velo plan, device only).
- Data: `src/services/` — parse and rank stations here, not in screens. `auth.ts` runs Google login (`signInWithGoogle`, `prompt: "select_account"`, redirect from `makeRedirectUri({ path: "login" })`) and turns Supabase errors into plain words; `supabase.ts` holds the client and favourites queries. `rides.ts`: rides are recorded in-app (CityBikes has no trips) — start is local, end writes one complete row (`upsert` on `user_id, started_at`, so retries never duplicate), plus month list and delete; table + RLS in `supabase/rides.sql`. `pricing.ts`: Velo tariff as data, **verify on velo-antwerpen.be before release**; costs are always shown as "estimated", "–" when no plan is set.
- Calendar (Figma "TRACK CALENDAR", node 86-941): fixed layout, never scrolls. Date of the selected day (today by default: 148 pt number, month + year, weekday right) · 3 stat pills for this month (rides ink, riding yellow, spent mint) · m t w t f s s (today's letter coral) · grid of circles (ink = rode, coral = today, `line` outline = past without rides, faint `line` fill = future, not tappable) · legend. Tapping today or a past day opens the day screen. Circles shrink only when 6 rows wouldn't fit the height. Rides still waiting to upload count too. No CityBikes credit; no mascot except on the empty day ("no rides this day").
- Calendar day (Figma nodes 87-947 / 87-1015): `DateBlock` (112, shrinks to 80 if needed) · 3 tiles (time yellow, spent mint, rides lilac) · "trips" · stacked `TripCard`s (150 high, 18 overlap, coral → mint → lilac → yellow → sand). Never scrolls: at most 2 cards, the rest in a page sheet ("+N more"). Press and hold a trip to delete it. Never give a Text a lineHeight below its fontSize.
- Rides: "start ride from here" on station detail in bikes mode; while riding, an ink banner (station · live timer · "end ride") sits above the bottom nav on every tab.
