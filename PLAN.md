# VELO — Project Plan

## 1. Project overview and concept

**App name:** VELO FLOW  
**Concept:** VELO FLOW  
**Platform:** React Native with Expo, for iOS and Android  
**Duration:** Five-week university assignment

VELO helps people in Antwerp find a nearby Velo station to pick up a bicycle or return one. Users choose what they need and immediately see a short, readable list of useful stations based on availability and distance. A map is not required for the main task.

The essential MVP contains four screens behind a short login, two availability modes, live station information, optional location, external directions, favourites saved to the user's account, and rides recorded in the app. Every user has an account: they log in with their Google account (Supabase Auth), with no password. There is no custom backend beyond Supabase.

## 2. Target audience and usage context

- **Students:** Find a bicycle between classes or a docking space near campus.
- **Commuters:** Quickly identify an available station during a daily journey.
- **Visitors:** Find a useful station without knowing Antwerp's station names.

Users may be outdoors, walking, using one hand, or in a hurry. The interface must work with large text, strong contrast, clear touch targets, and limited attention.

## 3. Problem statement

The geographically closest station may have no bicycles or no available docking spaces. A map full of station markers makes users inspect several stations before finding one that meets their immediate need.

VELO reduces this work by first asking whether the user needs a bike or a spot, then prioritising stations that can satisfy that choice.

## 4. Core task

**Help users find the best nearby Velo station to pick up or return a bicycle in a few seconds.**

For the MVP, “best” means the nearest station with a known, positive count for the selected mode. Availability determines eligibility; distance determines ordering. This is a transparent rule rather than an opaque recommendation score.

Success criteria:

- A user can choose a mode and identify a useful station without opening a map.
- Each station clearly shows the relevant count and distance from the selected origin.
- A user can open station details and launch directions.
- The task remains possible when location permission is denied.

## 5. API information and JSON fields

**Provider:** CityBikes  
**Requested network endpoint:** https://api.citybik.es/v2/networks/velo-antwerpen  
**Documentation:** https://api.citybik.es/v2/

Verified the [live Antwerp feed](https://api.citybik.es/v2/networks/velo-antwerpen) on 6 December 2026. The response identified the network as `velo-antwerpen` (“Velo Antwerpen”). All 322 records in `network.stations` had string IDs and names, numeric coordinates, integer bike and dock counts, and timestamp strings with UTC offsets. This is a snapshot of the schema. Availability must be fetched again when Phase 2 starts serving stations.

| JSON field | Expected meaning | Planned use |
| --- | --- | --- |
| `network.id` | Network identifier | Confirm the correct Antwerp network |
| `network.name` | Network display name | Confirm data source |
| `network.location` | Network city, country, latitude, longitude | Validate coverage |
| `network.stations` | Station collection | Feed the station list |
| `station.id` | Station identifier | Route selection and favourite storage |
| `station.name` | Station name | List and detail labels |
| `station.latitude`, `station.longitude` | Geographic coordinates | Distance calculation and directions |
| `station.free_bikes` | Available bicycles | Bike Mode count and eligibility |
| `station.empty_slots` | Available docking spaces | Spot Mode count and eligibility |
| `station.timestamp` | Station observation timestamp | Indicate data freshness |
| `station.extra` | Provider-dependent metadata | Use only fields verified for Antwerp |

Verification checklist before building the data layer:

- Request the endpoint and inspect actual station records and field types. If unavailable, inspect the network directory to confirm the current Antwerp ID.
- Confirm how zero, null, missing counts, invalid coordinates, and timestamps appear.
- Check whether Antwerp supplies reliable station closure, renting, or returning flags. Honour those flags when present and verified; do not assume availability alone proves a station is operational.
- Record a representative response fixture for development, clearly labelled as sample data.
- Confirm applicable usage requirements. Include visible “Station data by CityBikes” attribution linking to https://citybik.es/, as required by the provider documentation.

Normalize API responses before rendering. Missing or invalid counts mean **unknown**, not zero. Exclude unknown counts from positive availability recommendations, but show their status in details or favourites. Do not derive empty docking spaces from an assumed capacity.

Fetch the network once for shared use across screens. Refresh on entry when data is older than 60 seconds and provide pull-to-refresh. Avoid continuous background polling. Show observation freshness separately from the time of the latest successful fetch; availability can change before arrival.

## 6. Main functionality

### Essential MVP

0. **Log in:** Continue with Google. Google always shows its "Choose an account" page, so another account can be picked after logging out. No passwords. The session is remembered on the device until the user logs out.
1. **Choose a mode:** Home offers “I need a bike” and “I need a spot”. Nearby allows switching modes without restarting the flow.
2. **Find useful stations:** Bike Mode uses `free_bikes > 0`; Spot Mode uses `empty_slots > 0`. Sort qualifying stations by ascending straight-line distance, with the relevant availability count as a tie-breaker. Start with the nearest 10 and offer “Show more” rather than an arbitrary radius that could hide all results.
3. **Choose an origin:** Request foreground location only after the user chooses to use it. If denied or unavailable, offer a small list of preset Antwerp landmarks, including Antwerp Central. Clearly label distances as “from Antwerp Central”, for example, instead of implying they are from the device.
4. **Inspect a station:** Show both availability counts, location, distance, and observation time.
5. **Open directions:** Launch the device's maps application using station coordinates. Handle failure with a readable message and keep the coordinates visible.
6. **Save favourites:** Toggle a station's favourite status from the list or details. Favourites belong to the account (Supabase `favourites` table) and come back after logging out and in again. The device keeps a copy for instant display; on first login, favourites already saved on the device are merged into the account. Refresh their availability from the shared API data.
7. **Read availability visually:** Filled circles represent bikes; outlined circles represent free docks. Always accompany graphics with exact numeric labels.
8. **Record rides:** CityBikes has no user trips, so the app records them. In bikes mode, station detail offers "start ride from here"; the start is saved on the device so a restart doesn't lose it. While riding, a banner above the bottom nav shows the start station, a live timer and "end ride", which lists the 5 nearest stations with free docks. Picking one saves the ride (stations, start and end time, estimated cost) to the account. In Settings the user picks a Velo plan (day, week or year pass); the estimated cost per ride comes from the plan and the ride's duration, shown as "estimated", or "–" without a plan.

Distance uses a Haversine calculation and is labelled as approximate straight-line distance, not walking distance. No routing API or journey-time estimation is required.

### Optional after the MVP

Map browsing, automatic foreground polling, advanced recommendation scores, search, and richer animations are deferred to future improvements.

## 7. Screen descriptions

| Screen | Purpose | Essential content and actions |
| --- | --- | --- |
| Login | Identify the user without a password | "welcome to velo flow" headline, waving mascot, black "continue with Google" pill with the Google G, note that the Google account is only used to save favourites |
| Home | Choose the immediate task | VELO identity, two large mode buttons, access to favourites |
| Nearby | Find a suitable station | Mode switch, selected origin, location action, ranked list, relevant counts, approximate distances, refresh and favourites actions |
| Station Detail | Confirm a station and act | Station name, bikes, empty docks, freshness, coordinates or verified location label, distance, favourite toggle, directions |
| End ride (sheet) | Finish the active ride | 5 nearest stations with free docks, ride time and estimated cost, "cancel ride, don't save" |
| Settings | Choose the Velo plan | Day, week or year pass, or not set; used only for cost estimates |
| Favourites | Revisit saved stations | Saved station list, both counts, distance when available, remove action, tap to details, account email and "log out" |

Keep unavailable favourite stations visible with clear zero or unknown labels. If a saved ID disappears from the API, show “Station unavailable” with an option to remove it. Do not invent a street address from a station name or coordinates.

## 8. User flow

1. Log in with Google (skipped while a valid session is remembered). Then open Home and choose “I need a bike” or “I need a spot”.
2. On first use, explain the origin choice: use current location or select a preset Antwerp location.
3. If current location is selected, request permission. If denied or unsuccessful, continue with the preset selector.
4. Fetch station data and show suitable stations ordered by distance from the chosen origin.
5. Select a station to inspect details.
6. Optionally save the station, then open directions.

Returning users can open Favourites from Home or Nearby. Back navigation preserves the selected mode and origin for the current session. Request no permissions on initial launch before explaining their purpose.

## 9. Visual identity and UI/UX direction

- **Identity:** Minimal, bold, modern, and distinctive, with VELO as the main wordmark.
- **Typography:** Large headings, prominent availability numbers, and short labels. Support device text scaling.
- **Colour:** High-contrast black and warm white with a single accent colour, such as red. Pair every colour signal with text or shape.
- **Availability graphics:** Filled circles for bicycles and outlined circles for empty docks. Use a fixed-size group capped at 10 marks with an exact count beside it, so large counts do not create unwieldy layouts. Unknown availability receives an explicit label.
- **Hierarchy:** Lead each Nearby row with the selected mode's count, followed by station name and distance. Show both counts on details.
- **Interaction:** Large touch targets, accessible labels for icon buttons, visible pressed states, and screen-reader descriptions for availability graphics.
- **Outdoor use:** Maintain strong contrast and avoid small grey text or information that depends on subtle animation.

Prioritise a polished list-based experience. Dynamic graphics should reflect data without delaying the user's task or requiring complex animation work.

## 10. App states

| State | Expected behaviour |
| --- | --- |
| Logged out / first open | Show only the login screens; after login, show the two main tasks and explain location when an origin is needed |
| Google login cancelled | Stay on the login screen without an error |
| Google login didn't finish | Explain in plain words and let the user try again |
| Too many attempts | Ask the user to wait a minute |
| No internet during login | Say there is no connection and let the user retry |
| Logged out | Clear favourites from the device; they return from the account at the next login |
| Location permission pending | Keep preset-origin selection available |
| Location denied, disabled, or timed out | Explain briefly and offer Antwerp presets; provide a retry or settings action where appropriate |
| Loading stations | Show a clear loading indicator and prevent duplicate refresh requests |
| Refreshing | Keep existing rows visible while indicating an update |
| No bikes or spots available | State which mode has no results; offer refresh and mode switching |
| Empty station response | Show that station data is unavailable and provide retry |
| Network/API error without prior data | Show a readable error and retry action |
| Network/API error with prior data | Keep the last in-memory results, label them as out of date, and offer retry |
| Missing counts or invalid station data | Show unknown values honestly; exclude unusable records from recommendations |
| No favourites | Explain how to save stations and link back to browsing |
| Local storage failure | Keep the app usable and explain that favourites could not be saved |
| Outside Antwerp | Explain the service area and offer a preset Antwerp origin |
| Directions cannot open | Show a failure message and retain station coordinates |
| Ride active | Banner with start station, live timer and "end ride" on every tab; survives an app restart |
| Ride can't be saved (offline) | Keep it on the device, say so, and upload it next time the app opens |
| No Velo plan chosen | Save the ride without a cost; show cost as "–" |
| No free docks nearby when ending | Say so; the user can close the sheet and try again |

Persisting station responses for offline use is optional; the MVP only retains the latest response while the app is running. Never present sample or old data as current live availability.

## 11. Technical requirements

- Use the existing React Native and Expo project. Its installed Expo major version is **58** at planning time.
- Before implementing Expo or React Native APIs, consult the matching [SDK 58 documentation](https://docs.expo.dev/versions/v58.0.0/) and the [Expo documentation index](https://docs.expo.dev/llms.txt).
- Use Expo Router for navigation. Keep screens in `src/app/` and shared components, hooks, types, services, and utilities outside the route directory.
- Use TypeScript models with runtime checks at the API boundary.
- Use a small shared state layer for station data, selected mode, origin, and favourites. Avoid adding a state-management dependency unless necessary.
- Choose an SDK-compatible foreground location module and local persistent storage solution after checking current documentation. No background location is needed.
- Authentication: Supabase Auth with Google (`signInWithOAuth` with `prompt: "select_account"`, in an in-app browser via `expo-web-browser`, then `setSession`). The session is persisted with AsyncStorage and checked with Supabase (`getUser`) at startup. Logged in = a non-anonymous user with an email who signed in with Google; anything else is signed out. Logged-out users only reach the login routes (Expo Router `Stack.Protected`).
- Favourites are stored per user in Supabase with row level security (`user_id = auth.uid()`), plus a device copy that is cleared on logout. Store only favourite station IDs. Do not persist device location in the MVP.
- Use device maps for directions; no embedded map dependency is required.
- Support safe areas, different screen sizes, accessible text sizes, and efficient rendering of station lists.
- Rides are stored per user in Supabase (`rides` table, `supabase/rides.sql`, RLS `user_id = auth.uid()`). The active ride and rides that failed to save are kept on the device and retried when the app opens. Costs are estimates from the user's chosen Velo plan; the tariff in `src/services/pricing.ts` must be verified on velo-antwerpen.be.
- No custom backend beyond Supabase, no passwords, payments, reservations, or bicycle unlocking.
- Add dependencies only during implementation, using Expo's compatible installation command and the project's package manager. This planning task installs nothing.
- Run lint and TypeScript checks during development. Verify both iOS and Android with available devices or simulators, and record any platform that could not be tested.

## 12. Development milestones

| Week | Focus | Concrete deliverable |
| --- | --- | --- |
| 1 | Validate API and design | Verified Antwerp payload and field notes, four-screen wireframes, visual direction, final MVP checklist |
| 2 | Build the core discovery flow | Home, Nearby, mode switching, API normalization, loading/error states, preset origin and distance ranking |
| 3 | Complete station actions | Foreground location with fallback, Station Detail, maps directions, freshness labels |
| 4 | Finish favourites and visual design | Persistent favourites, availability circles, accessible labels, empty states, consistent styling |
| 5 | Verify and prepare submission | iOS/Android checks, fixes, usability walkthroughs, screenshots, assignment documentation and demonstration |

MVP acceptance checks:

- Both modes use their correct API field and exclude zero or unknown availability from recommendations.
- Ranking uses the selected origin and presents approximate distances honestly.
- Denying location does not block the task.
- Details and directions refer to the selected station.
- A user can log in with Google, and their favourites survive an app restart and logging out and back in, and can be removed.
- Loading, empty, failed requests, unknown data, and first-open flows are understandable.
- Availability remains readable without colour or circle graphics alone.
- Lint and typecheck pass, with platform validation results recorded.

Protect the final week for fixes and submission. If time is limited, reduce visual effects and extra browsing controls while retaining the four screens, correct data, location fallback, and favourites.

## 13. Future improvements

These are outside the essential five-week scope:

- Optional map view and station-name search.
- Custom origin search or map-based origin selection.
- Walking routes and travel-time estimates from a separate routing provider.
- A recommendation score balancing distance and availability, validated with users.
- Configurable foreground refresh with attention to battery use and provider limits.
- Persisted station cache for offline browsing with explicit freshness labels.
- Availability notifications, subject to platform restrictions and additional architecture.
- Dark mode, multilingual support, and richer reduced-motion-aware graphics.
- Historical availability predictions only if a suitable historical data source is available.

All future work must preserve the main task: quickly finding a useful nearby station.
