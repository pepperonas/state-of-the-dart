# Changelog

Alle wichtigen Änderungen an diesem Projekt werden in dieser Datei dokumentiert.

Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.0.0/),
und dieses Projekt folgt [Semantic Versioning](https://semver.org/lang/de/).

## [Unreleased]

## [0.56.0] - 2026-12-03

### Changed
- **Material 3 Expressive & AAA visual polish (base design preserved):**
  - **Arena & elevation:** deeper overhead spotlight and ambient stage glow on `.gradient-mesh`, multi-layered elevation shadows with top-edge specular highlights (`--m3-elevation-1…5`) in dark and light themes, frosted `backdrop-blur` dialogs/sheets/navigation (`.sotd-nav-bar`, `.sotd-nav-rail`).
  - **Expressive springs:** buttons, icon buttons, FABs, chips, navigation active pills and segmented indicators now morph and slide on the generated `--m3-spring-spatial-fast` spring tokens.
  - **Dartboard realism:** radial-lit tournament surround with outer metallic bevel, recessed rim around the double wire, dual-stroke metallic spider wire and subtle drop shadows on the wire numbers.
  - **In-game AAA HUD:** broadcast glow on `.sotd-numeral`, framed stat telemetry wells (`.sotd-hud-tile`), luminous checkout banner + keycap dart chips, golden glow on won leg pips, glowing rank stripe & up-next aura on `PlayerRow`, tactile keycap depth on `.sotd-key`, and a layered stage-flash + counter-rotating outer starburst on `HeroMoment` (180 / checkouts).
  - **Main Menu, PageShell & Landing:** stage-lit hero CTA card with subtle dartboard-ring watermark (`.sotd-hero-cta`), section accent bars, specular icon badges (`.sotd-icon-badge`), and framed screenshot showcases (`.sotd-showcase-frame`).

## [0.55.0] - 2026-11-30

### Changed
- **Hover light is a white hairline again, pulsing evenly:** white rim (0.75)
  on a dark keyline (black 55 %, 1.8) so it reads on cream, black and the
  rings alike; white halo and wash breathe on one symmetric curve
  (`cubic-bezier(0.37, 0, 0.63, 1)`, 0.9 s alternate, halo 0.3 → 1,
  1.6 → 3.4 px). Number glows white. The amber gradient is gone.

## [0.54.0] - 2026-11-30

### Changed
- **Hover light is yellower, thinner and faster:** gradient #fff38a → #ffc93a,
  halo #ffd84a at 1.8 (blur 1.6), rim 0.8, number #ffe45c. The pulse runs
  0.7 s instead of 1.3 s and swells the halo 1.2 → 2.4 px.

## [0.53.0] - 2026-11-30

### Changed
- **Hover light is now yellow to orange and pulses:** the rim is drawn with a
  radial gradient (yellow at the bull, orange at the double ring), the halo is
  orange, the number glows gold. While the pointer stays on a bed the halo and
  the inner wash breathe (1.3 s, alternate, endless); fade-in/out timings are
  unchanged. Reduced motion: no pulse.

## [0.52.0] - 2026-11-29

### Added
- **Input board lights up under the pointer:** the bed under a mouse or pen
  gets a crisp white rim with a soft halo and a breath of light inside, and
  its number glows. M3 Expressive effects motion: on with the effects-fast
  spring (~140 ms, no overshoot), off over 700 ms on standard-accelerate, so
  the bed stays lit and then lets go — a quick sweep leaves a short trail.
  The lights are one layer above all beds (`BoardFace hoverGlow`, state from
  pointer events; touch is ignored, a tap would stick); the old
  `hover:opacity-80` dimming is gone. Reduced motion: no transition.

## [0.51.0] - 2026-11-23

### Changed
- **One dartboard everywhere:** the landing page's regulation board (WDF
  geometry from `boardGeometry`, board colours, spider wire, Bangers numbers,
  soft light) is now `components/dartboard/BoardFace.tsx` and also draws the
  in-game input board (`Dartboard.tsx`). Every bed stays a tap target; gold
  route, blue alternative and the breathing hint are unchanged.
- **Realistic darts in the landing demo:** steel point, knurled tungsten
  barrel, shaft, three flights in perspective and a soft shadow on the board.
  A dart flies in from the oche, strikes and shivers before it settles
  (reduced motion: still).

### Changed
- **Landing page (stateofthedart.celox.io) in the game's look:** same colours,
  fonts (Bangers + Roboto Flex, self-hosted) and shapes as the app, dark like
  the game. Hero shows the at-the-oche card with a checkout route; fresh app
  screenshots; a free/premium section instead of "100 % kostenlos"; five
  languages named; new link preview image; old indigo screenshots removed.

## [0.50.0] - 2026-11-22

### Added
- **Italian, Spanish and French** besides German and English (all ~3,100
  strings, achievements included). Chosen in the settings
  (`i18n/languages.ts`), saved with the account. The three files load on
  demand (`changeAppLanguage` in `i18n/config.ts`) — the main bundle does not
  grow. Missing keys fall back to English. `_many` plural forms added.
- Signed out, the app starts in the browser's language (unknown → English).
- **Public changelog in the app** (`/changelog`, English only):
  `src/data/publicChangelog.ts`, written for players — nothing about
  security, infrastructure, admin tools, costs or prices (a test enforces a
  forbidden-word list and that the current version has an entry). Reached
  from the footer version number and Account → Help.
- The adaptive bot names (Beginner/Regular/Pro) are translated instead of
  German/English only.

### Fixed
- Changing the language saved only after its strings had loaded; navigating
  away right after picking lost the choice. Both run at once now.

### Notes
- The legal pages stay German (binding version). Emoji avatar search labels
  exist in German and English only.

## [0.49.3] - 2026-11-22

Every open bug report was checked against the code; eleven were already
fixed, these five were not.

### Fixed
- **Undo + re-entry counted a visit twice** for every visit achievement
  (counts like "500× 60+" and streaks like "10× 60+ in a row" — bug report
  27.02.). Increments now carry the visit's position (`visitKey`) and count
  once; score streaks are computed from the match's own visits
  (`trailingRun`), so an undone visit leaves the streak.
- **"Three in a Bed" and "Perfekter Visit" always came together** — they
  checked the same condition (bug report 06.03.). "Perfekter Visit" is
  retired (`RETIRED_ACHIEVEMENTS`): no longer awarded or counted (462
  achievements), the 8 players who have it keep and still see it.
- Two achievements were named "Konstanter Scorer"; the 500× one is now
  "Sechziger-Maschine" / "Sixty Machine".

### Added
- **Statistics table in a game: current leg or whole match** (bug report
  21.02.), like history, chart and heatmap. `utils/scopeStats.ts` uses the
  match totals' buckets.
- **Alternative checkout in a second colour** (four bug reports, 21./22.02.):
  the board marks the first alternative in blue (route gold, route wins a
  shared bed, `'25'` = outer bull); phones show it under the route on the
  hero card; the alternatives list carries the blue swatch as legend.

## [0.49.2] - 2026-11-20

### Fixed — registration mails never arrived at Gmail
- Gmail accepted the verification mail (250 OK from gmail-smtp-in) and then
  dropped it: not in the inbox, not in spam or trash. Plain test mails from
  the same account, same sender name and a link to stateofthedart.com
  arrived — the template was the cause: HTML only (no text part), emoji in
  subject and title, gradient header, `<style>` block, the "verify your
  email [button]" phishing shape.
- All app mails (`server/src/services/emailTemplates.ts`, pure): text part +
  simple HTML with inline styles, subjects without emoji, `Reply-To:
  support@celox.io`. Verified: the new verification mail lands in the Gmail
  inbox (Primary).
- Sender is **support@celox.io** (production `.env` switched on the VPS,
  backup `.env.bak-20261120-122526-smtp`); code defaults moved off the old
  Namecheap host and `stateofthedart@celox.io`.
- User input in mails is escaped (a name or contact message could carry
  markup); subjects stay on one line.
- `emailTemplates.test.ts`, mutation-checked.

## [0.49.1] - 2026-11-20

### Security — free-plan bypasses (commit security review)
- A stored match could be re-sent with the same number of players but a
  swapped roster (a strong bot for a player) and skipped the check, which
  only ran when the roster grew. `checkMatchSave` (services/plan.ts) lets an
  existing match through only with its stored roster as it is.
- `botLevel` was not validated: `"abc"` became `NaN`, and `NaN > 5` is false.
  `validBotLevel` requires an integer 1–10 (400 otherwise); the stored value
  is a number.
- Unlimited bots on the free plan stay on purpose: bots throw on their own and
  cannot stand in for a person; the per-game limit applies anyway.

## [0.49.0] - 2026-11-20

### Added — a real free plan
- After the trial the app no longer locks: login refused expired trials (403)
  and `ProtectedRoute` sent every screen to `/pricing`. Free now means X01,
  Cricket, Around the Clock and Shanghai with **2 per game**, **3 own
  players** (one auto-added "Guest" exempt), **bots up to level 5**, training
  *doubles* and *around-the-clock*, statistics with the **last 20 games**,
  all achievements. Premium (trial, subscription, lifetime, admin) adds up to
  8 per game, unlimited players, bots to 10, online, tournaments, all training
  modes, heatmaps, full history, CSV/Excel/PDF reports, the TV scoreboard.
- **Server-enforced** (`server/src/services/plan.ts`), plan read from the DB
  on every request, never from the JWT: `POST /players` (count, bot level),
  `POST /matches` (new or growing roster, strong bots), `POST /training`
  (mode), `PUT /tournaments` (new ones), `GET /players/:id/heatmap`,
  `GET /matches` (history capped at 20; the start-up heatmap batch returns
  empty instead of 402). Refusals are **402** `{code: 'premium_required',
  feature, limit}`; a hard ceiling of 8 per match applies to everyone.
- **The online socket asked for nothing** — anyone could open rooms. It now
  requires a valid token and premium (`socket/access.ts`, `io.use`).
- App: `utils/plan.ts` mirrors the limits (test keeps them identical);
  `useAuth().plan`; `PremiumLock`, `PremiumGate` (online, tournaments, TV,
  locked training modes), `PlanLimitDialog` on any 402 with "Premium
  ansehen"; locks in setup (X01 + Cricket/ATC/Shanghai picker), players,
  training, statistics (heatmap, export), history, home tiles; account page
  and pricing list what premium adds and what stays free. The JSON backup in
  the settings stays open.
- Security review: the guest exemption is keyed on a name — only one guest is
  exempt, and renaming it into a real player counts (`checkRename`).
- The unused, broken `middleware/subscription.ts` (looked up users by tenant
  id) is removed.
- Tests: `plan.test.ts` (server rules, socket access, app/server parity),
  `e2e/free-tier.spec.ts` with a seeded free account (UI and direct API).

## [0.48.1] - 2026-11-20

### Fixed — a deleted paused game came back
- Deleting under "Spiel fortsetzen" removed the match on the server, but the
  device kept its refresh copy (`state-of-the-dart-active-match`). On the next
  load it was restored and posted again — POST is create-or-replace, so the
  match was back (live logs: every DELETE followed by POST 201 seconds later).
- Server: `deleted_matches` tombstones; `deleteMatch` (matchStore) deletes and
  records; `upsertMatch` returns `gone` → POST answers **410** for a deleted id.
- Client: `forgetMatch` / `FORGET_MATCH` drop the match from memory and the
  refresh copies; the resume screen calls it after a delete, `persistMatch`
  on 410 (create) or 404 (update). A failed delete is shown, not swallowed.
- Tests: matchStore tombstones, GameProvider forget/410, and
  `e2e/resume-delete.spec.ts` (pause, delete, reload — mutation-checked).
- `e2e/eight-players.spec.ts` measures the start buttons once their entrance
  has settled (CI caught the last row one pixel mid-animation).

## [0.48.0] - 2026-11-20

### Changed — a new landing at `/`
- `/willkommen` is gone (redirects to `/`, nothing links to it); signed-out
  visitors get the landing at `/` as before, and the auth screens' way back
  points there.
- Hero: what the app does, played out — `LegDemo` throws a nine-darter on a
  real board (geometry from `boardGeometry`), the scoreboard counts along,
  suggests T20 · T19 · D12 at 141 and ends with "Game shot! 9 darts ·
  average 167". The numbers come from `legScript` (tested against the
  checkout table). Runs only while on screen; reduced motion = one still
  frame.
- Sign up with email, continue with Google and sign in sit in the hero and
  again at the end (`JoinPanel`), with the honest trial note (30 days, no
  payment details).
- Real screens from the app (laptop, phone, TV) in `public/landing/` as WebP.
- `GoogleMark` shared by landing, login and register.
- The signed-out landing joined the axe, touch-target and contrast sweeps
  (phone + desktop).

## [0.47.2] - 2026-11-19

### Fixed
- 0.47.1 rejected every visit whose `expectedRemaining` was out of date —
  including a total typed before the new leg's state reached the client. The
  rejection was silent, so the game waited for a visit that never came (seen
  on CI). Now only a stale **checkout** (`score === expectedRemaining`) is
  rejected, with a notice to enter it again; typed totals are booked against
  the real remaining score.

## [0.47.1] - 2026-11-19

### Fixed — online: a checkout could be booked twice
- A clicked "Check-out" button kept focus. When the same player started the
  next leg and typed a score before the new state arrived, Enter belonged to
  that button (`shouldHandleGameKey` leaves Enter on a focused button alone),
  so the old checkout was sent again and the server booked it as the new
  leg's first visit (301 → 180, no checkout possible). This was the
  `e2e/online.spec.ts` hang (3.0 min, then a pass on retry) since October,
  which pushed CI past its 15-minute limit.
- The panel drops focus after sending a visit; every visit carries
  `expectedRemaining`, and `applyThrow` rejects a stale one (`stale`, shown to
  nobody — nothing was booked). Clients without the field still play.
- Pinned in `OnlineGamePanel.test.tsx` and `socketRooms.test.ts`, both
  mutation-checked.

## [0.47.0] - 2026-11-19

### Changed — navigation: a fifth destination, "Konto"
- Settings, account, subscription, guide, shortcuts, contact and bug report
  lived in a dropdown behind the initial in the home header — on the home
  screen only, and on a phone labelled by nothing but a letter. The bar and
  rail now carry **Konto** (`/me`, `AccountHub`): a summary (name, email,
  plan, upgrade) and labelled rows grouped Konto / App / Hilfe / Verwaltung.
  The dropdown (`UserMenu`) is gone.
- Every app screen lights up its section (`navSection`): match history,
  dashboard and leaderboards → Statistik; settings, account, admin → Konto.
  Settings and account lead back to the account page.
- Page title on phones back to 28 px (36 px cut the app name at 390 px).
- New `e2e/navigation.spec.ts` (phone + desktop), `navSection.test.ts`; `/me`
  joined the axe and contrast sweeps.

## [0.46.1] - 2026-11-19

### Fixed
- Bangers leans right and its last glyph reached past the box: under
  `truncate` the T of "DART" lost its bar. Display classes, scores and rank
  stamps get `padding-inline-end: 0.12em` with a matching negative margin, so
  nothing around them moves.
- The landing drew its own footer on top of the app's — the footer showed
  twice on `/`.

### Changed
- Page titles (`h1`) `clamp(2.25rem, …, 3rem)`, section titles (`h2`)
  `clamp(1.875rem, …, 2.375rem)`, like the klatsch titles.

## [0.46.0] - 2026-11-19

### Changed — new look, after klatsch.celox.io
- Type: **Bangers** for display (page titles, display/headline-large/medium,
  scores, rank stamps, the start wheel) and **Roboto Flex** for all text.
  Both self-hosted (`public/fonts`, `src/styles/fonts.css`, OFL licences in
  `public/licenses`); Inter, Google Sans Flex and every Google Fonts request
  are gone.
- Palette: the klatsch scheme — raspberry primary, warm rosé neutrals — with
  gold as tertiary, in both themes. Theme colour, manifest and app icon follow.
- Scores (`.sotd-numeral`): Bangers with a hard drop shadow; `AnimatedNumber
  numeral` punches with a scale beat instead of swelling variable axes.
- Background: an arena — light from above, a gold glow from the floor, dark
  corners.
- Pinned by `src/tests/consistency/fonts.test.ts` (no third-party fonts, every
  font file and licence present, display and scores in Bangers).

## [0.45.0] - 2026-10-26

### Changed — eight players in a quick match, readable at every size
- From five players on the scoreboard tightens: on phones (and tablets in
  portrait) the other players become half-width tiles in two columns, on
  larger screens the rows get denser and go two columns wherever the pane is
  wide enough. With eight players the whole field, the player at the oche
  and the complete input now share one screen at 390×844, 768×1024,
  1024×768, 1440×900 and 1920×1080.
- The player who throws next is marked ("Nächster", ring; read out as
  "throws next").
- Phones: on every turn change the input dock is scrolled fully into view —
  the confirm button never sits below the fold.
- Setup: selected players show their place in the throwing order.
- Start wheel: from five players the starter buttons sit two a line on
  phones, labelled with the name alone (the accessible name keeps "… beginnt").

### Fixed
- The game screen used `overflow-x: hidden`, which made it a scroll
  container of its own and silently broke every `position: sticky` inside
  (the two-pane input column, the phone-landscape score strip). Now
  `overflow-x: clip`.
- The light theme's legacy border on bare buttons made the input keys and
  actions 10 px taller than in the dark theme; they carry no border now.

## [0.44.0] - 2026-10-22

### Changed — in-game motion slower and more present
- The thrower stays the hero card for 1 s after a visit (was 0.45 s), so the
  visit is seen landing; input is free at once as before.
- The hand-over spring takes ~1.2 s with a visible overshoot (was ~0.7 s);
  the incoming name builds up at 65 ms per letter (was 30 ms).
- The remaining score counts down on its own slower tally (`GAME_TALLY`,
  ~1.1 s, never overshoots) on the hero card and the rows; the digits swell
  for longer.
- The "−60" stamp is larger (headline size, ring, stronger pop) and stays
  2.4 s; the small rising delta on rows is larger and slower.
- "Your turn" ring pulses twice, thicker, with an outer glow; flames follow
  after 1.7 s.
- A 180 holds the screen for 2.8 s (was 1.6 s), with a slower burst and a
  bigger number swell; ton sparks and hero fountains carry more particles.
- The leg-won overlay stays 3.2 s (was 2.5 s, still closes on a tap); the
  legs tile glows longer and stronger.
- `src/tests/motion/presence.test.ts` pins the slower timing.

## [0.43.0] - 2026-10-13

### Changed — one look across the app
- The four game setups (X01, Cricket, Around the Clock, Shanghai) use the page
  frame of every other screen: back and title on one line, the settings below.
  They had a "Zurück" pill over a narrow card with the title inside it. The
  three standalone setups share one player picker (`SetupPlayerPicker`) instead
  of three drifted copies.
- Green means "that worked", not "go": every main action is the filled
  (primary) button. "Spiel starten", "Caller testen", import, register and
  others were green while "Raum erstellen" was blue. `success` stays for the
  Hit key of Around the Clock and a copy button that has copied.
- Training modes and the dashboard quick actions follow the home rule:
  practice is secondary, one tone; the quick actions are one filled button and
  tonal ones, no longer blue, purple and green.
- Shanghai's start number and rounds use the shared segmented button, like
  Around the Clock (which now uses the shared one too).
- The bug report and debug flag buttons no longer float in the bottom-left
  corner, where they covered player rows and cards on phones. They sit at the
  foot of the navigation rail from tablet width up, and in the title row on
  phones (`ReportActions`).
- Filter chips on both leaderboards scroll in one row (`ChipRow`) instead of
  wrapping into four uneven lines; chips never shrink or wrap.
- Statistics on a phone: the three headline figures stand side by side as
  compact tiles instead of three tall cards.
- Typography: 102 raw Tailwind text sizes replaced by the M3 type classes;
  off-scale radii and shadows (achievement toast, hint, game end) moved to the
  M3 scales.

### Tests
- Consistency tests: no green call to action, setups in the page frame, no raw
  text size, shadows only from the elevation scale, training in the practice
  tone, chip rows scroll, no fixed report FAB. 7 mutation probes caught.
- `page-frame.spec`: setups' title on the page line at 390 and 1440 px, report
  buttons in the header/rail, nothing fixed over the content, leaderboard chips
  in one row.

## [0.42.0] - 2026-10-13

### Changed — live heatmap and visit history
- The live heatmap shows the player at the oche. A tap on another player's chip
  shows that player until the turn passes; then it is back on whoever throws
  (`utils/heatmapFocus.ts`). Before, it was stuck on the first player.
- The visit history is a score sheet (`VisitSheet`): one row per round, one
  column per player, the current player's column marked. A cell shows the
  score with the remaining score beside it and, only when the darts are known,
  the beds ("T9 · 12 · T5"). Typed totals no longer carry the sentence
  "Summe getippt – Felder unbekannt" (screen readers still hear it). A tap on a
  cell opens the correction. The whole-match view heads each leg. Two rounds
  of three players were six cards; now they are two rows.

### Tests
- `visitSheet.test.tsx` (rows/columns, typed cells, edit, active column, leg
  headers, empty state, heatmap focus), `refresh.spec` checks the heatmap
  follows the turn and a pick lasts one turn. 6 mutation probes caught.

## [0.41.0] - 2026-10-13

### Changed — favicon and app icon
- New mark: a dartboard (red/green rings, cream and black segments) with a dart
  in the bull on a deep blue tile. The old favicon was hairlines on black and
  disappeared in a browser tab.
- Geometry is computed (`tools/app-icon/gen.mjs`), PNGs rendered with Chromium
  (`tools/app-icon/render.mjs`): `icon-192/512.png` (rounded, "any"),
  `icon-maskable-512.png` (edge to edge, board in the 80 % safe zone),
  `apple-touch-icon.png` (180, no transparent corners), `favicon.ico` (16 + 32),
  `favicon.svg`. Favicon sizes use a simplified board (rings only) and a
  thicker dart — wedges blur to grey at 16 px.
- The manifest no longer declares one 2048 px JPEG as 192 and 512 and as
  "any" and "maskable" at once. The two old JPEGs (830 KB, precached by the
  service worker) are gone. The landing page uses the same favicon.

### Tests
- `appIcon.test.ts`: SVGs equal the generator output, manifest PNG sizes are
  real, links exist, ico entries, no transparent corners on the masked icons.
  4 mutation probes caught.

## [0.40.0] - 2026-10-13

### Fixed
- Redo survives a refresh: the redo history is saved with the running match
  (`state-of-the-dart-active-redo`, a device game key) and restored on reload.
  It is validated first (`utils/restoredRedo.ts`): players of this match, darts
  that could be thrown, ids the match no longer holds — one bad entry drops the
  whole stack, never half of it.
- The correction button on a desktop read "Korrektur bes…": it now says
  "Übernehmen" everywhere (the box beside the slots already says "Korrektur");
  the long form stays as the tooltip.
- The statistics radar drew a spike past its outer ring: the average was divided
  by 80 and never capped (112.88 → 141 %). Every axis is clamped to 0–100 and
  the average's full mark is 100 (`utils/performanceRadar.ts`).

### Tests
- Reducer tests for the restored redo history (incl. foreign, broken and
  still-booked entries), `performanceRadar.test.ts`, and a reload case in
  `redo.spec.ts` that also checks the correction label fits. 6 mutation probes
  caught.

## [0.39.0] - 2026-10-13

### Changed — achievements, leaderboard, player list
- Achievement cards: the tier is the badge's shape and, once unlocked, its
  colour; below it the tier in words and the rarity as one quiet, translated
  chip ("Selten" instead of "RARE"). The tier chip, the saturated rarity chip
  and the area chip are gone — three rainbow chips per card.
- Achievement filters: one scrolling row of categories; the area is a dropdown
  and "unlocked only" a switch, instead of a second row of nine chips and a
  checkbox inside a box.
- Leaderboard: the medal colour is a stripe on the left and the place number;
  no frames (the silver one was the brightest thing on the page) and no trophy
  icon for place 1 next to trophy avatars. The summary figures are one colour.
- Player list: two direct actions per row (statistics, rename) and an overflow
  menu for "main profile" and "delete". The eye button went — the name already
  opens the profile.

### Tests
- `lists.test.tsx` (card meta, tinted badge, filter controls, leaderboard
  stripe/number, player row actions). 7 mutation probes caught, one no-op
  control stayed green as it should.

## [0.38.0] - 2026-10-13

### Changed — home and statistics
- Home: every game mode has its own glyph — Cricket (new: the circled-and-crossed
  "closed" mark, computed in `tools/gen-icons.py`), Around the Clock (clock),
  Shanghai (dart), Online (globe); four of them shared the target before.
- Home: one tone per kind — play primary, practice secondary, review tertiary —
  instead of colours that followed no rule.
- Home: the last tile of a section stretches over the empty cells of its row
  (`utils/tileSpan.ts`), so "Auswerten" no longer ends in a hole.
- Statistics overview: three headline figures (games, win rate with a ring,
  average with the best average beneath), then eight calm detail tiles. Zeros
  are shown in the quiet text colour, "never yet" as —. The randomly coloured
  tiles and the label dimmed with opacity are gone.
- The win/loss pie chart is gone (the ring says the same); the performance radar
  lost the scale numbers that sat on top of its axis labels.

### Tests
- `homeStats.test.tsx` (glyphs, tones, last-tile span, quiet zeros, ring share,
  shared baseline) and a home grid check in `page-frame.spec.ts` at 700 and
  1440 px. Every new assertion mutation-probed (8 probes).

## [0.37.0] - 2026-10-13

### Changed — game screen
- Player rows show the place in the leg as a small disc on the avatar instead
  of a poster beside the remaining score — "2 75" read as 275.
- One filled button under the input: "Bestätigen". The numpad's check key is
  gone (confirm takes a typed total and sets an edited dart, like Enter), undo
  is tonal instead of a purple slab, clear is neutral instead of red.
- The numpad's bottom-left key is backspace (last digit, then last dart)
  instead of "C"; with the numpad open the separate "remove dart" button is
  left out. "0" takes two columns.
- Desktop: "Wurf zurück" is a compact tonal button; the "how was it thrown?"
  chips sit in one scrolling row under their label; the keyboard sentence under
  the input became a "Tastenkürzel" link that opens the shortcuts dialog.
- Match statistics: labels without colons, the current player's column is a
  faint tint (the header keeps the strong one).

### Tests
- `inputActions.test.tsx` (numpad keys, backspace order, confirm sets an edited
  dart, one filled button, shortcuts link), badge placement in `HeroCard.test`,
  and `refresh.spec` asserts the place sits left of the name, ≥ 48 px from the
  score. A first version measured a 12 px gap and passed against the old
  poster — it sat exactly one flex gap from the score.

## [0.36.0] - 2026-10-13

### Changed — one page frame
- Every screen behind the navigation goes through `PageShell`: one frame
  (1152 px, 1280 px for admin), back, title and actions in one header row, the
  body starts flush under the title. Before, players and the leaderboard centred
  a narrow card, history and achievements went full width and stats put back
  beside the title — the title jumped from page to page. Now it sits at the same
  spot on every page (±2 px, measured at 390 and 1440 px).
- The navigation destinations (Statistics, Achievements, Players) have no back
  button any more — the bar/rail is the way back. On a phone the back button
  shows the arrow only, page actions show their icon.
- A subtitle sits in its own header row and can no longer push the title up.

### Fixed
- Achievements: the player picker was empty and showed 0/463, because it took
  the first player once, while the list was still loading.
- "1 pausierte Spiele" / "1 paused games" — singular forms.
- Players without a game showed "Ø 0.00"; now "Ø —". The line reads
  "1 Spiel · Ø 112.88" instead of "Spiele: 1 | Ø: 112.88".

### Tests
- `e2e/page-frame.spec.ts`: titles line up and frames match on nine pages, back
  sits on the title line, no horizontal scroll, destinations have no back button.
- Consistency guards: no own page frame outside games/auth, no second back
  button or second h1 in a PageShell page, no `max-*` breakpoint variants (the
  raw `phoneland` screen makes Tailwind drop them silently — `max-sm:hidden`
  shipped once and did nothing).

## [0.35.2] - 2026-10-13

### Changed — player rows like the hero tiles
- `LegPips` (shared): one stroke per leg needed, won ones filled, decorative;
  `MAX_PIPS` = 9, above that "/ N". Used by the hero tile, the phone hero
  meta line (replaces "0/3 zum Sieg") and `PlayerRow` (replaces "0/3 L").
- `PlayerRow` meta line: average emphasised, sets when played (`row-sets`),
  legs won + pips (`row-legs`); the sentence stays sr-only. Rows still 56 px.

## [0.35.1] - 2026-10-13

### Changed — player icons drawn larger
- `PlayerAvatar`: the glyph is a fraction of its disc (`GLYPH_FILL` in
  `icons/avatarFill.ts`: game icons 62 %, emoji 66 %, app icons 70 %) instead
  of fixed pixels at ~55 % — the xl disc grows to 128 px on desktop while its
  glyph stayed at 52 px (41 %). Discs one step up (sm 40, md 56, lg 72 px);
  new `xs` = the old 32 px, used by the heatmap player chip. Initials scale
  with the disc.
- Hand-made discs now use the same rule (`avatarGlyphSize`) or `PlayerAvatar`:
  leaderboard, training player picker, stats comparison, tenant selector,
  settings profile, user settings; select option icons 18 → 22 px.
- Measured at 320/390/1440 px in both themes: no glyph outside its disc, no
  horizontal overflow, player rows still 56 px, the confirm button where it was.

### Changed — hero card stat tiles
- Average, darts and legs tiles echo the top of the card: small uppercase
  label, big tallying number (`AnimatedNumber`), equal heights. Legs to win
  are pips beside the legs won (`legs-pips`, "/ N" above 9 legs); the sentence
  stays for screen readers.

## [0.35.0] - 2026-10-12

### Added — redo
- `REDO_THROW`: visits taken back by undo are kept in `GameState.redoStack`
  (memory only) and booked again in order — across a leg boundary, out of a
  completed match, and with the bot visits undo stepped over. `redoTarget()`
  says what would come back: the top visit, if it belongs to the player at
  the oche and the input is empty or still holds exactly its darts.
- Confirming the darts undo put back unchanged keeps the rest of the history;
  any other visit, a correction, removing a player, a new/loaded match or a
  refresh drops it.
- "Wurf vor" button (with the visit's name; an icon on phones) and
  Ctrl/Cmd+Shift+Z / Ctrl/Cmd+Y. `shouldHandleGameKey` now lets the redo
  chords through (it only knew Ctrl+Z).

### Added — every emoji as an avatar
- Avatar picker tab "Emojis": all 1906 emoji (emojibase-data 16.0.3, MIT;
  generator `tools/gen-emoji.mjs` → `emojiData.ts`, lazy, ~80 kB gzip), nine
  groups, five skin tones, search by German/English name and keywords.
- Stored as `em:<emoji>` and drawn as the emoji (SVG text, system colour
  font) in `AvatarGlyph` and on the start wheel; a bare emoji from an older
  profile still resolves to an app icon.

### Fixed
- New-player form on phones: the name field was squeezed and "Avatar wählen"
  ran out of the card; both rows wrap now.
- The picker's header rows no longer shrink under the grid.

## [0.34.0] - 2026-10-12

### Changed — the turn change ("relay")
- After a visit the thrower stays the hero card for 450 ms (`useHandover`,
  display only — the game, input, bots and `aria-current` move on at once);
  the visit lands there as a `stamp` ScoreDelta and the score tallies down.
  A second change during the hold jumps straight to the newest player;
  undo, new legs, resume and reduced motion never hold.
- Then the next player's card opens out of its row on the slower `HANDOVER`
  spring (stiffness 120, ζ 0.82): name built up letter by letter
  (`NameReveal`, mask reveal, plain text afterwards), the number grows with a
  uniform scale from row size, one "your turn" ring (`.sotd-turn-ring`), the
  flames after 1050 ms.
- The checkout route on the hero shows only once the hero is the player at
  the oche.

### Fixed
- The growing card no longer squashes avatar and number: it moves by
  position only and opens with a clip (removed once open, so shadow and fire
  glow are not cut) instead of being scaled by `layout`.
- The row the thrower turns into no longer repeats the "−60".

### Tests
- `useHandover`, `handover` (aria-current, stamp, arrival, NameReveal), the
  relay E2E in `arena.spec.ts`; seven mutation probes caught.
- `e2e/avatars.spec.ts` no longer depends on the player list's pagination.

## [0.33.0] - 2026-10-12

### Added
- 165 player avatar icons from game-icons.net (CC BY 3.0) in eight groups,
  stored as `gi:<name>`. Vendored originals + manifest (author per icon) in
  `tools/avatar-icons/`, generated by `tools/gen-avatar-icons.py` into
  `avatarCatalog.ts` (eager, small) and `avatarPaths.ts` (lazy chunk,
  ~127 kB gzip, loaded on first use). Drawn by `AvatarGlyph` on their 512
  grid with the default nonzero fill (the app's own icons use evenodd).
- German/English label per icon; the picker searches labels.
- Credits: picker footer and an imprint section "Bildnachweise".

### Fixed
- The player management avatar picker closes after a pick.
- Avatar previews (new player, game setup, global leaderboard) printed the
  stored value as text instead of drawing it.

### Tests
- `avatarIcons` (data vs. vendored SVGs, authors, labels, glyph, picker,
  credits) and `e2e/avatars.spec.ts` (pick by German name, chunk loads once,
  path data never in an eager bundle).

## [0.32.1] - 2026-10-11

### Fixed
- Wheel: the text beside the spinning wheel flickered and the wheel
  stuttered. The turning SVG's corners changed the dialog's scroll height
  every frame (a scrollbar came and went, the text reflowed), and a
  `drop-shadow` filter on the turning SVG was re-rendered every frame. The
  wheel now turns inside a clipped round layer (`will-change: transform`),
  the shadow is a still circle behind it, and the wheel is slightly smaller
  (`min(88vw, 100dvh − 23rem, 72rem)` / landscape `min(52vw, 78dvh, 72rem)`)
  so the dialog never scrolls.

### Tests
- `e2e/wheel.spec.ts` samples the dialog's overflow on every frame of the
  spin: it must stay 0 (the old wheel measured 107 px).

## [0.32.0] - 2026-10-11

### Added
- Undo of a typed visit comes back as a total to correct ("60 → _"): type
  the right total + Enter replaces the visit, Esc / an empty Enter keep it.
- Correct any earlier visit: the hero card's last-visit pills and a pencil in
  the visit history open a dialog (total or darts). `EDIT_THROW` re-scores
  every later visit of the leg in play; a correction that would create a
  checkout is refused; a finished leg only takes a swap with the same score.
- "How was it thrown?" chips after a typed total: up to three likely
  decompositions (`utils/decompose.ts`); a tap makes the darts exact.
- "N of M darts recorded exactly" under the live and match heatmaps; the
  visit history shows "total typed" instead of invented darts.

### Changed
- Heatmaps count exact darts only. Typed totals were reconstructed into
  guessed darts (60 → T20) with invented coordinates and painted a
  mental-arithmetic player's board solid T20. Guessed darts no longer carry
  coordinates.
- The S/D/T grid is a shared `DartGrid` component.

### Fixed
- Stored player heatmap: every undo booked the previous visit a second time
  and never subtracted the undone one. It is now booked by visit id
  (`diffVisitDarts`): added, subtracted, swapped. Guessed T20s already stored
  cannot be removed — the aggregate carries no flag.
- Insight cards follow a revision of the visits, not their count, so a
  correction updates them.
- The confirm button no longer runs past the card edge on narrow phones.

### Tests
- `heatmapExact`, `decompose`, `editVisit`, `gameReducer.edit`,
  `ScoreInput.correction`, `EditVisitDialog`, announce; `e2e/correction.spec.ts`.
  Ten mutation probes, all caught.

## [0.31.4] - 2026-10-11

### Changed
- Wheel fills the screen: portrait `min(92vw, 100dvh − 21rem, 80rem)`,
  landscape `min(58vw, 86dvh, 80rem)` with title, buttons and result beside
  it. Wedge names (14–24 units, weight 800), avatars (30 units), title,
  winner name, start buttons and hub label scale with the viewport
  (`clamp`/`vmin`-style sizes; buttons never below 48 px).
- Longer spin: at least 6 turns with drag 0.32 (~6.5 s, was ~4.3 s).
- The dialog centres with `safe center`: content taller than the screen
  scrolls instead of being cut off at the top.

### Fixed
- CI: `docsSync` expected the git-ignored `tools/screenshots/out/` to exist;
  it is now exempt like other generated paths.

## [0.31.3] - 2026-10-11

### Fixed
- Wheel: the flapper spun wildly during the spin. Every peg started a new
  spring with `set`, which inherited the previous spring's velocity; the pegs
  pumped it up to 10^13 degrees. Each peg now stops the running spring, jumps
  the flapper (velocity reset) and springs back from rest, capped at 28°.
- Wheel: the lifted winning wedge (scale 1.06) poked out past the rim; now
  1.02, inside the rim stroke.

### Changed
- Wheel is larger: `min(86vw, 60dvh, 38rem)` instead of `min(78vw, 20rem)`;
  hub and flapper scale with it. Result and choice buttons share one grid
  cell, so a small phone shows the wheel, all buttons and "skip" without
  scrolling, and the wheel does not jump when the result appears.

### Tests
- `e2e/wheel.spec.ts` (phone + desktop): wheel size, flapper rotation
  sampled every frame stays within 30°. Fails against the old code
  (measured 5·10^21°).

## [0.31.2] - 2026-10-11

### Changed — documentation
- README (de/en) rebuilt: social preview, product buttons, PayPal donation,
  headline badges (lines of code, unit and E2E tests), highlight and
  grouped badges, device mockups from real screenshots, developer, support
  and MIT license sections. Old February screenshots (`docs/mockups`,
  `docs/screenshots`) removed; `SCREENSHOTS.md` rewritten.
- `tools/screenshots/`: reproducible captures (`npx playwright test -c
  tools/screenshots`, own config, not part of the E2E suite) and
  `compose.mjs` for mockups + the 1280×640 social preview in `docs/media/`.
- `scripts/count-loc.mjs` measures lines of code; `docsSync` fails when the
  badge overstates the count or lags it by more than 2k.

### Fixed — accessibility
- Player tiles in the game setup carry `aria-pressed`: a screen reader could
  not tell which players were selected.

## [0.31.1] - 2026-10-11

### Fixed
- Flames on the player at the oche were invisible since 0.30.0: the shared
  fire slot is a direct child of `.sotd-on-fire`, whose
  `> :not(.sotd-fire-canvas)` rule forced it to `position: relative` — the slot
  collapsed to 0 px. Excluded `.sotd-fire-slot` and pinned it absolute.
  New E2E (`arena.spec.ts`) measures the canvas in the hero card before and
  after a turn change; mutation-checked.
- Turn change: avatar, name and remaining score fly again as shared elements
  (`spot-avatar|name|rest-<id>`, position only — text is never stretched).
  The card growing from the row keeps the container morph; the card turning
  back into a row stands at once (shrinking it squashed the text).

## [0.31.0] - 2026-10-11

### Added — TV / second-screen scoreboard
- `/scoreboard` (`ScoreboardScreen`, a game route: no navigation, screen kept
  awake): display only, sized in viewport units — hero with the remaining
  score (~32 vh), live visit, checkout route, average, darts in leg, leg pips,
  last visits; every player as a row with rank and remaining; moments for
  visit / ton / 180 / bust / leg; a winner panel; full screen button; pointer
  hides when idle.
- `utils/scoreboard.ts`: snapshot type, `momentBetween` (forward steps only —
  an undo shows nothing), `isNewer`, `publishScoreboard` (BroadcastChannel +
  localStorage copy), `subscribeScoreboard` (channel + `storage` event).
- `ScoreboardPublisher` in GameScreen publishes only when the content
  changed; the completed screen republishes the last snapshot with the
  winner. The scoreboard never touches GameContext.
- "Open on a second screen" button in the game header (2/3-pane layouts).
- The scoreboard copy is cleared on sign-out with the other device games.

## [0.30.0] - 2026-10-11

### Changed — insights
- Below the panes (2/3-pane layouts) the insights are always-open cards in a
  two-column grid (`insights-grid`, `insight-<id>`): stats + history left,
  heatmap + chart right. Stats table shows all players side by side, active
  column tinted. Rendered through `DeferredSection` (memo + `useDeferredValue`)
  so it never competes with the turn-change animation.
- Phone sheet: `SegmentedButton` tabs (stats / history / chart / heatmap); the
  live heatmap is only computed while visible.

### Changed — wheel
- `utils/wheelPhysics.ts`: Coulomb friction + drag (`dω/dt = −μ − kω`), winner
  decided first, μ solved by bisection, `planSpin` picks ω₀ from the target.
- `SpinnerWheel` rewritten: SVG wedges in M3 container tones, wind-up, peg
  flapper with spring kick + `audioSystem.tick` + haptic, winner wedge steps
  forward, hub morphs circle → burst with sparks. Per-name label size (12–16
  px, cut only when needed).

### Changed — turn change
- `HeroCard`/`PlayerRow` share one `layoutId` container (M3 container
  transform, `springSpatialSlow`); content uses `layout="position"` and fades
  in early; `ScoreDelta` takes `from` so the remounted card still shows "−60".
- One `FireCanvas` per match, portalled into a host element that is
  re-parented into each new hero card — no WebGL context per turn (was a
  400–450 ms long task on every change).
- Numpad confirm key: check icon instead of "↵".

## [0.29.0] - 2026-10-11

### Added — feedback ladder
- `utils/feedback.ts`: `feedbackLevel` (1 visit, 2 ton, 3 = 180 or 100+
  checkout, 'bust') and `personalBestHits` (best visit, best 501 leg — only
  against a recorded baseline).
- One effect in GameScreen drives it from the newest booked visit (humans and
  bots alike; an undo fires nothing). Ton: `burst('spark')` from the
  thrower's card + `ton` haptic. 180 / new best visit: `HeroMoment` (number
  swelling out of a circle → soft-burst morph, PB chip, `pointer-events:
  none`, 1.6 s) + `burst('hero')` + `hero` haptic.
- Leg overlay: recap (darts, average, checkout), radial burst, avatar on a
  circle → sunny (burst for 100+ checkouts) morph, best-leg chip, `leg`
  haptic; the broken CSS confetti dots are gone.
- Match won: a finite `burst('match')` sequence + `match` haptic.
- Roboto Flex numerals (`AnimatedNumber numeral`, `.sotd-numeral`): weight
  and width swell on every change; the hero's number breathes in checkout
  range. Font loaded cut to digits.
- Haptics: `ton`, `hero`, `undo`, `leg`, `match` patterns.
- `utils/shapes.ts`: `burst` shape.

### Removed
- `react-confetti` (its winner confetti looped forever); all particles go
  through the lazy canvas-confetti with token colours and
  `disableForReducedMotion`.

### Tests
- `feedback.test.ts` (7), `heroMoment.test.tsx` (4), E2E: a 180 shows the
  hero moment without blocking input, a won leg shows its recap.

## [0.28.0] - 2026-10-11

### Changed — game screen "Arena"
- **Spotlight:** `HeroCard` for the player at the oche (remaining sized by
  viewport height, checkout route, rank stamp, darts in leg, average, legs to
  win, last 5 visits), `PlayerRow` for everyone else (rank as a stripe).
  Both share framer `layoutId`s, so the turn passing morphs the next row into
  the hero card. Replaces `PlayerScore` and the equal desktop card columns.
- **Layout by M3 window size class** (`useWindowClass`): compact/medium —
  rows, hero and the input docked at the bottom, stats/history/heatmap/board
  in a bottom sheet (`Dialog variant="sheet"`, drag the handle down to close);
  phone landscape — strip + input as before; expanded — two panes; large/xl —
  three panes with a context pane (board above the fold, stats), no 1280-px
  cap, and the UI scales up with the viewport above ~1900 px.
- The input card no longer repeats the remaining score; under the total it
  previews what the visit leaves ("→ 401", also on a bust). The checkout route
  moved to the hero card. Phones get a dense input (undo and clear as icons).
- Flames only from 600 px up; phones keep the warm frame without WebGL.

### Tests
- `arena.test.ts` (5), `HeroCard.test.tsx` (9, replaces PlayerScore tests),
  `e2e/arena.spec.ts` (5: phone dock + sheet, hero swap, 2/3 panes, board
  above the fold, no width cap at 2560). `refresh`, `fast-play` and
  `achievements-flow` adapted to the new layout.

## [0.27.0] - 2026-10-11

### Added
- **Triple in / triple out.** `utils/checkRules.ts`: check-in and check-out
  as `single | double | triple`, stored as flags (`tripleIn`/`tripleOut` next to
  the double flags; old matches keep their meaning). `evaluateVisit`,
  `isBust`, `numpadDarts` and the checkout route follow the rule; triple-out
  routes are solved (up to 180, last dart a triple); 1 and 2 left are a bust
  under triple out. Setup: two segmented buttons "Check-in" / "Check-out".
  Menu and resume list show the rules (`ruleTags`: DI/TI/DO/TO).
- **Legs to win** on every card ("1/3 zum Sieg", "zum Satz" in sets) and in
  the phone strip ("1/3 L", full sentence for screen readers).
- **Numpad folds on keyboard-first desktops** (fine pointer + hover + ≥ 1024 px):
  folded by default with a keyboard hint and an unfold control, remembered per
  device (`sotd-numpad-open`). Touch keeps it open.

### Known limits
- Bots aim for doubles and online games stay double-out.

### Tests
- `checkRules.test.ts` (9), `numpadFold.test.tsx` (6), a triple-out E2E;
  `layout.spec.ts` unfolds the numpad on desktop before measuring it.

## [0.26.0] - 2026-10-11

### Changed — motion
- **One spring source:** `utils/springs.ts` holds the M3 Expressive specs
  (spatial / standard / effects × fast / default / slow, plus the number
  tally). `utils/motion.ts` derives the framer transitions from it, and
  `tools/gen-springs.ts` samples the same curves into CSS `linear()` easings
  (`--m3-spring-*` in `motion.css`). A test fails if the two drift apart.
  The effects springs are critically damped springs now (were tweens).
- Dart slots: spring in, animate out (`AnimatePresence`), darts that land
  together stagger; the visit total tallies.
- **Bust:** the slot row shakes and turns error-red, the total box shows
  "Bust", and the bust haptic fires on the busting dart (not 800 ms later).
- Hand-over: a "−60" rises off the player's score; the phone strip's turn
  ring glides to the next player (`layoutId`); the fire frame fades in.
- Checkout row: height always reserved (the numpad no longer jumps on turn
  changes), route chips morph per dart.
- Input modes enter on a shared X axis; keys round off on press (spring
  `linear()` token), state layer and ripple; Enter is filled primary.
- Player-card badges pop in, one row reserved.

### Fixed
- `.animate-slide-in-right` pointed at a keyframe that did not exist.
- Reduced motion: the achievement card's box-shadow/opacity loops, the hint
  shimmer and the icon pulse kept running (framer only stops transforms).
- Text dimmed by opacity: the checkout button pulse (now a ring), the
  achievement header loop, `opacity-70/80` labels on cards and strip.
- Hard-coded loop durations now come from tokens.

### Tests
- `springs.test.ts` (5), `gameMotion.test.tsx` (6), and an E2E check that no
  endless animation runs during play under reduced motion.

## [0.25.1] - 2026-10-11

### Added
- **Place in the leg** on every player card and in the phone score strip:
  a poster in the style of gostumblr's match score (Google Sans Flex, wght 925
  / wdth 45 / slnt -10, turned −8°, glow in its own colour). 1 green, 2 yellow,
  3 orange, 4 red, 5+ neutral (`--m3-rank-1…5`, darker hues in the light
  theme). The card takes the colour as a corner glow and an outline.
- `utils/legRanks.ts`: competition ranking on confirmed visits (shared score =
  shared rank, 1, 1, 3); nobody ranks while everyone is level.

### Changed
- The glowing-board leg-leader icon is replaced by the rank (`legLeaderId`
  removed; the resume table keeps `legLeaderFromRemaining`).
- The font is loaded cut to the digits (`text=0123456789`).

## [0.25.0] - 2026-10-11

### Fixed — quick play
- **A visit typed right after a confirm was booked to the previous player.**
  The turn passed one second after `CONFIRM_THROW`; it now passes at once
  (`NEXT_PLAYER` dispatched right after, never on a checkout).
- **Digits typed straight after Enter were dropped.** A numpad total was added
  as darts and confirmed in a later effect; keys in between saw "three darts"
  and were ignored. `onCommitDarts` adds and confirms in one go, and the
  keydown listener always runs the handler of the latest render.
- **"Auto next player" off hung the game** — nothing advanced a human. A
  "Next: name" button (and Enter) now does.
- **Bust showed a negative remaining score** for the 800 ms before its
  auto-confirm; double-in was ignored there. The scoreboard now shows
  `evaluateVisit().newRemaining`.
- **The leg-won overlay swallowed every tap for 5 s.** A tap or key closes it
  (the closing tap does not press anything beneath), otherwise 2.5 s. Bots
  wait for it. After a set-winning leg it showed 0 legs; it now shows the set.
- The confirm button was disabled while a total was typed; it now takes it.
  Numpad keys no longer keep focus, so a later Enter commits instead of
  pressing the digit again.

### Changed
- Hand-over chip above the input ("Ben · 60 → 441").
- Typed total shown next to the dart slots; checkout route inside the input
  card (alternatives stay below on desktop).
- Phones: dartboard helper behind a toggle (per device), so a visit fits on
  one screen; the strip scrolls the thrower into view.
- Desktop player columns are only mounted on desktop — the fire shader no
  longer ran hidden on phones. Live heatmap computed only while open.
- A numpad total plays one pop; a new score call drops stale queued calls;
  audio logs go through `logger`.
- Achievement hint sits at the top, closes after 4 s, shows its icon.

### Tests
- `e2e/fast-play.spec.ts` (5): back-to-back visits, bust never negative, leg
  overlay closes on a tap, checkout route on screen at 390×844, no player
  cards (fire canvas) on phones.
- `ScoreInput.fastPlay.test.tsx` (9), `audioQueue.test.ts` (2).

## [0.24.0] - 2026-10-05

### Fixed — achievement unlocks

False unlocks:
- **"Rally Master" (at least 20 visits)** unlocked on every leg: the metric was
  treated as lower-is-better.
- **"Quick Finish" (under 12 darts, 301)** got the darts of the last visit
  (1–3) and unlocked on any leg in any mode. It now gets the darts of the whole
  301 leg.
- **Darters (9/12/15/18/21/24 darts, 501)** also unlocked in 301 and 701 legs.
- **"Unter …" was "at most"**: quick 301/701, efficient winner, the speed
  achievements and "legs under 15 darts" now require strictly less
  (`matchMode: 'below'`).
- **Efficient Winner** was checked after every leg, mid-match and for losers;
  now once, for the winner, over the finished match.
- **Numpad totals** are stored as reconstructed darts. Dart patterns (triples,
  Robin Hood, Shanghai …), checkout doubles and one/two-dart checkouts were
  judged on those guesses. Typed darts are now marked `estimated` and skipped
  for every dart-level check.
- **Busts** (stored with score 0) counted as zero visits and low scores.
- **"Robbery" (first checkout attempt)** fired on any one-dart checkout.
- **Close win** fired on every win of a single-leg match; whitewash, close
  win, decider and the "lost" checks read `legsWon`, which resets every set.
- **Checkout percentage** tiers ignored their minimum of 20/30 attempts.
- **"Perfect Nine" (9 visits of 60+ in a row)** counted 60+ visits in total.
- **Distinct checkout values / opponents** were +1 per checkout / per match.
- **Bots** earned achievements and showed toasts.

Could never unlock:
- **"All achievements"** (both of them) waited for themselves.
- **Training**: 80 % three times in a row, perfectionist (100 %), fast and
  good, around the clock (all numbers), all six modes, "every mode N times".
- **Three-dart checkouts in a row**.

Wrong streaks:
- First/last leg streaks were fed the win streak; a lost match did not end
  the whitewash streak; a lost leg did not end the no-bust streak.
- **Daily streaks were computed in UTC** while SQLite grouped by local date —
  in Berlin "today" was yesterday, so every daily play/training/three-wins
  streak was broken.

Persistence:
- Unlocks made while the achievement list was loading from the API were
  overwritten by the merge.
- Unknown/legacy ids no longer count toward "unlock N achievements".
- A leg announced twice (undo across the leg boundary) is evaluated once.

Achievements already unlocked by these bugs stay unlocked.

## [0.23.1] - 2026-10-05

### Fixed

- **Stored averages recalculated** with the 0.23.0 rule (3 darts per visit,
  actual darts for the checkout): 78 match rows, the career average and best
  average of 17 players and 10 personal bests. Before, a visit of 60 entered
  on the numpad counted as a 180 average (e.g. a best average of 180 became
  37.12). Seed/demo matches and rows without stored throws are untouched.
  Backup and procedure: `server/scripts/recalc-averages/`.

## [0.23.0] - 2026-10-05

### Fixed

- **Averages counted stored darts, not visits.** A total typed on the numpad
  is stored as "plausible" darts — 60 is one T20 — so a visit of 60 showed a
  180 average; darts thrown, first-9, darts per leg, the nine-darter check and
  three darts-per-leg achievements were skewed the same way (fewer darts could
  even unlock them). `dartsInVisit()` now counts three per visit and the darts
  actually used for a checkout. Averages already stored for past matches keep
  their old value.

### Changed

- Resume screen: each paused match shows its standings as a table — player,
  legs won, remaining score in the current leg, average — with the leg leader
  marked, plus current leg and "best of" in the meta line. Matches started and
  left without a single dart say so. `GET /api/matches` returns `remaining`
  per player and `currentLeg`/`totalVisits` for unfinished matches
  (`currentLegState` in `services/matchStore.ts`).

Checked against production: every paused match's stored legs won equals the
leg winners in the legs table — the many 0 : 0 are real (no leg finished yet,
several matches have no dart at all).

## [0.22.0] - 2026-10-05

### Changed

- The glowing board on a player card now marks the **leader of the current
  leg** (lowest remaining score after confirmed visits; nobody while it is
  shared, e.g. at the start of a leg) instead of the player at the oche — the
  burning frame already shows whose turn it is. `utils/legLeader.ts`, with an
  accessible label.
- Won legs: the legs tile turns tertiary with one filled trophy per leg, and
  springs once with a soft glow when a leg is won during play (not on mount,
  resume or undo). Reduced motion keeps the tint, drops the glow.

## [0.21.0] - 2026-10-05

Achievements during a game, and checkouts typed on the numpad.

### Fixed

- **A checkout typed on the numpad was a bust under double-out.** The total
  was turned into "plausible" darts (T20 first), which rarely end on a double —
  141 at 141 busted. A total equal to the remaining score now follows the
  checkout table (`numpadDarts`, `routeToDarts` in `utils/scoring.ts`); every
  finish 2–170 except the bogey numbers is pinned. Found while testing the
  achievement flow, which then showed "180 and then bust".

### Changed

- Achievement notifications in a game: mid-leg they stay a toast at the top
  and a tap anywhere else closes them (the tap still reaches the button under
  it). At the end of a leg or match they go centre stage over a scrim, larger,
  in two columns from three on, do not close on an outside tap and stay until
  "Continue" — even after the leg overlay underneath has gone. Signalled by
  the game screen through `utils/celebrationMoment.ts`.

## [0.20.0] - 2026-10-04

The game screen: a refresh loses nothing, four players fit beside the input,
and the player at the oche burns.

### Fixed

- **Throw history and throw charts were gone (regression in 0.19.0).** A text
  replacement meant for the live heatmap's leg/match toggle hit the first of
  three identical markers and deleted the visit history and the chart section
  with it. Restored verbatim; `e2e/refresh.spec.ts` now opens all three
  sections and checks the chart draws data points.
- **A refresh mid-visit dropped the darts already entered.** Scores and turn
  survived; the unconfirmed darts did not. They are now kept in
  `state-of-the-dart-active-throw` (tied to the match id, validated on load,
  dropped when a bot is up) and come back with the match.

### Changed

- Desktop game screen: from three players on, the cards split — the first half
  left of the input, the rest right of it above the match statistics.
- The active player's card burns: flickering glow, a border cycling orange →
  rose → amber and WebGL flames along the bottom edge, ported from
  nice-to-be-nice (`components/game/FireCanvas.tsx`, 2D fallback, one context
  at a time and released on unmount, off under reduced motion — a still warm
  frame remains).

## [0.19.0] - 2026-10-04

The heatmap shows the real beds of the board, coloured by share of hits.

### Fixed

- **Bull hits and misses were drawn on the 6.** The bed angle lookup did not know
  25/50/0 and returned 0°, i.e. 3 o'clock.
- The cloud was an invented scatter around a fixed point per bed: no throw
  coordinates are ever recorded. Singles only ever showed in the outer single
  area; the rings were out of proportion.
- 500/600 px heatmaps were cut off on a phone; the canvas ignored the device
  pixel ratio and looked blurry.
- The live heatmap left out misses while the stored one counted them, so the
  rates had different bases. The match history turned the bull into "D50".

### Changed

- New `DartboardHeatmap` (SVG, WDF proportions, `utils/boardGeometry.ts`)
  replaces `DartboardHeatmapBlur`. One warm ramp as theme tokens
  `--m3-heat-1…6`, square-root scale, misses as a chip beside the board.
- Tap a bed for its details; the bed list underneath is the keyboard and
  screen-reader path. "Cluster centre / scatter radius" (fiction without
  coordinates) became the **favourite zone**: strongest number and its neighbours.
- `utils/heatmap.ts`: `normalizeHeatmapKey` reads every key format,
  `aggregateBeds`, `boardStats`, `heatLevel`, `heatmapFromThrows` (shared by the
  live heatmap and the match history), translated `formatSegmentName`.
- Tests: bed data, board geometry, component, and an E2E spec at phone and
  desktop size; the heatmap view joined the contrast and axe sweeps.

## [0.18.0] - 2026-09-27

The rest of the Material 3 Expressive list — and the game on a phone turned sideways.

### Added

- **Phone landscape layout** (`phoneland`: landscape, ≤ 500 px high): the score
  input splits into two columns — numpad right, darts/actions left — and the
  score strip puts name and score on one line. A whole turn now fits on 844×390;
  before, only the top row of the numpad was on screen and confirm sat at 700 px.
- **`Menu`** (WAI-ARIA menu button): arrows, Home/End, Enter/Space, Escape with
  focus return, Tab to leave. The account menu and the stats export menu were
  hand-built dropdowns that only closed on an outside click.
- **M3 Expressive shapes** (`utils/shapes.ts`, computed polar curves):
  achievement badges show their tier by outline — circle, cookie, sunny,
  clover, gem.
- `Fab` gained the small (40 px) and secondary variants; the floating bug-report
  and debug buttons use it. Selected cards carry the selection ring themselves
  (`<Card selected>`).

### Changed

- Every `transition-all` (60) is gone: it animated layout properties and ran on
  Tailwind's 150 ms ease. Plain `transition` now runs on the M3 motion tokens.
- Nested surfaces are separated by tone, not stacked shadows (one elevated card
  inside an elevated card, in the training menu).
- Export failures are reported instead of only logged.

### Tests

- Menu keyboard behaviour; shape geometry (inside the box, the circle is round,
  nine scallops on the cookie); consistency guards for `transition-all` and for
  nested elevation (with cross-checks); a phone-landscape case in
  `e2e/layout.spec.ts` (confirm and the whole numpad on screen); axe with the
  account menu open.

## [0.17.1] - 2026-09-27

### Security

- **Online seats could be taken over.** 0.17.0 keyed a seat by the client id
  the browser sent — and the same id was broadcast to everyone in the lobby
  and the room. Joining with a copied id rebound the seat: another player could
  throw for you. The browser now keeps a secret that is sent only to the
  server; the public seat id is its SHA-256 hash (`seatIdFromSecret`), so a
  broadcast id cannot be replayed. Found by an automated security review of
  the 0.17.0 commit; live in 0.17.0 for about an hour.

## [0.17.0] - 2026-09-27

Online multiplayer, playable.

### Added

- **An online match can be played to the end.** The mode could create rooms and
  start a game but had no way to enter a throw. Now: a scoreboard (remaining,
  legs, whose turn), a score pad with keyboard input on your turn, a checkout
  button with the suggested route, the last visits, a winner screen and a
  rematch for the host. Visits are announced to screen readers.
- **A dropped connection no longer ends the match.** Seats are keyed by a stable
  client id, not the socket; a player whose connection drops mid-game keeps
  their seat for 60 seconds and gets it back on reconnect (a phone that locks
  its screen loses its socket within seconds).
- Typed totals are checked before sending: impossible totals (179, …) and
  finishes that do not exist (168, 171 with double-out) get a reason.

### Fixed

- **The throw-off did not alternate between legs** online: the player after the
  leg winner started, so whenever the non-starter won, the same player threw
  first again.
- The "Beta" label on the online tile is gone. The room list is a real list and
  every join button names its room.

### Tests

- Room logic: identity by client id, held seat and reconnect, rematch with the
  throw-off moving on, leg throw-off alternation, client id sanitising.
- `e2e/online.spec.ts`: two browsers play a whole match through the UI, one
  reloads mid-leg and keeps the seat, the non-starter wins a leg (the only case
  that tells the throw-off rules apart), rematch. Both server rules were
  mutation-probed against it.

### Known limits

- Rooms live in server memory: a deploy or restart ends running online games.
  Online matches are not saved to statistics.

## [0.16.0] - 2026-09-26

Tournaments are saved.

### Added

- **Tournaments live in the database** (table `tournaments`, `/api/tournaments`).
  They were React state only: a reload, a closed tab or a phone going to sleep
  lost the whole bracket. Every confirmed match is saved, legs entered for a
  match that is not confirmed yet are saved shortly after the last tap.
- The tournament screen lists running tournaments (resume) and finished ones
  (with the winner), each can be deleted after a confirmation.

### Fixed

- **Clickable cards were not controls.** A `Card` with `onClick` rendered a bare
  `div` — tournament modes, the player picker and every other clickable card
  were out of reach for keyboard and screen readers. It now carries
  `role="button"`, a tab stop, Enter/Space and `aria-pressed` for selections.

### Tests

- `tournamentStore.test.ts` against the real schema: round trip, update,
  ordering, tenant isolation (no reading, overwriting or deleting another
  tenant's tournament), cascade, validation.
- `e2e/tournament.spec.ts`: create a tournament in the UI, enter a leg, reload,
  resume, finish the match, reload — the result stays.

## [0.15.0] - 2026-09-26

The last German on the English screens, and backups that leave the server.

### Changed

- **Achievements are translated**: all 463 names and descriptions. The German
  definitions in `types/achievements.ts` stay the source; translations live
  under `achievement_defs.<id>`, read through `achievementName()` /
  `achievementDescription()`.
- Match exports (CSV, Excel, PDF) follow the app language — they were English
  for everyone. Newly created adaptive bots are named in the active language.
  The admin activity chart's label is translated.

### Fixed

- "Unlock all 464 achievements" — there are 463. The description now fills in
  the real target, which was already computed at runtime.

### Operations

- **The database is now backed up off the server.** It lived in no external
  backup at all: the nightly VPS backup skips `/var/www` as a whole, and the
  only copies were the ones `deploy.sh` makes on the same disk (deleted after
  7 days). It is now a named exception in the VPS backup (off-host to the Time
  Capsule, restore verified) and has a nightly local backup at 03:15.

### Tests

- `achievementDefs.test.ts`: every achievement has both languages, de.json is
  word for word the definitions, no stale ids, the count is real, and no
  component renders achievement text around the helpers.

## [0.14.0] - 2026-09-26

Accessibility and translation — both measured in the running app, both guarded.

### Added

- **Screen readers hear the game**: a polite live region announces every visit
  ("Anna: 100, Rest 401"), busts, leg and match wins and undos. The app had no
  `aria-live` in play at all.
- **Keyboard shortcuts overlay** on `?` (not while typing in a field).
- **`<html lang>` follows the language** — it was hard-coded to `en` while the
  app speaks German by default, so screen readers read German with an English
  voice.
- **48 px touch targets** for every icon button, chip and button (an invisible
  hit area; the visual size is unchanged). Footer links, the volume sliders and
  the achievements filter now meet the WCAG 2.5.8 minimum of 24 px.

### Changed

- **The app is fully translated**: about 1070 hard-coded German strings in 55
  components moved to `de.json`/`en.json` (1628 keys each). English users no
  longer see German on the stats, training, game, account, pricing and landing
  screens or in the user guide. Two hand-written `language === 'de' ?` forks
  are gone. The German legal texts stay German — that version is binding.
- Bot names follow the language; dates use the active locale.
- The user guide is a real dialog now (Escape closes it, focus stays inside).

### Fixed

- **Training statistics crashed** (`ReferenceError`) as soon as a player had
  training sessions — a helper was used before it was defined.
- Clickable rows and images that no keyboard could reach (player list,
  leaderboard, screenshots) are real buttons and links. On phones the player
  list squeezed the name to 2 px beside the action buttons; they now stack.
- Unnamed buttons (account avatar, cricket miss, around-the-clock undo),
  unlabelled volume sliders.

### Tests

- `src/tests/i18n/i18nGuard.test.ts` — no literal text in JSX (TypeScript AST,
  including `cond ? 'a' : 'b'` and readable attributes), no language forks,
  identical keys and placeholders in both languages, every static key exists.
- `src/tests/a11y/clickables.test.ts` — nothing reacts to a click without
  being a control.
- `e2e/a11y.spec.ts` — axe-core (WCAG 2.1 A/AA) on 20 screens plus X01,
  Cricket, Around the Clock and Shanghai in play, touch-target sizes, and the
  live announcement. Every guard has a cross-check against a deliberately
  broken case and was mutation-probed.

## [0.13.0] - 2026-09-26

Material 3 Expressive, consistently — and measured, not eyeballed.

### Fixed — display bugs

- **Eleven classes did nothing**: `text-error-500`/`-400` and `border-error-500`
  (the `error` colour has no number scale) — error text in the admin panel,
  leaderboard and game setup showed in the default colour.
- `dark:` classes in the match details never applied (the app never sets
  `dark`): dark grey text on dark surfaces.
- The loading screen for every lazy route was a legacy glass card with white
  text — white on white in the light theme.
- Unloaded font weights (`font-black`, `font-extrabold`), an undefined
  animation class, a responsive prefix on an M3 type class.
- **Text contrast now meets WCAG AA on eleven screens in both themes**,
  measured in the browser (new `e2e/contrast.spec.ts`). Fixes it forced:
  locked achievement cards and the inactive player card were dimmed with
  `opacity`, which multiplied into every text colour (3.99:1); tier and rarity
  chips painted their colour as text on a 20 % tint of itself (1.05:1 for gold
  in the light theme); the footer version was faded to 3.98:1.

### Changed

- **Charts follow the theme**: a shared `useChartTheme()` feeds the M3 tokens
  into all seven chart files (grid, axes, series, tooltip) — they had
  hard-coded dark greys and a black tooltip.
- **No more browser `alert()`/`confirm()`** (36 calls): an app-wide
  `useFeedback()` gives M3 snackbars and confirm dialogs, translated.
- **Dialogs behave like modals**: focus moves in, Tab stays inside, Escape
  closes, focus returns to the opener, the title labels the dialog. The
  hand-built overlays (Around the Clock, Shanghai, bug report, match details)
  use the shared dialog; the rest got dialog semantics.
- **One loading indicator** (M3 Expressive morphing shape) instead of six
  spinner styles.
- Colours come from the M3 roles: the numbered legacy scales are gone, ranks
  use gold/silver/bronze tokens tuned per theme, selection uses the primary
  ring, scrims use the scrim token.
- Admin panel, guide, settings and training on the M3 type scale (the admin
  panel went from 105 ad-hoc font sizes to 3 responsive ones); an
  `m3-emphasized` style replaces 58 `m3-* font-bold` combinations.
- Route changes fade through (M3).
- New primitives: `TextArea`, `LoadingIndicator`, `useFeedback`.
- The consistency test now also covers `App.tsx` and forbids dead classes,
  theme-blind colours, numbered legacy colours and native dialogs.

## [0.12.0] - 2026-09-26

The app's structure: one tap to play again, a real navigation, and a game
screen that fits a phone.

### Added

- **Home screen rebuilt.** A large "Rematch" button starts the last pairing
  with the last settings in one tap (it took about seven taps plus the
  spinner); a paused game sits right next to it; the other modes and the
  statistics are grouped. Guide and contact moved into the account menu.
- **M3 navigation**: a bottom bar on phones, a rail from tablet width —
  Home, Stats, Awards, Players. Hidden on game screens and public pages.
- **Score strip on phones**: all players' remaining scores in one row. The
  stacked player cards used to push the confirm button below the fold
  (918 px on an 844 px screen); now score, input and confirm fit on one
  screen. Pinned by `e2e/layout.spec.ts` at phone and desktop size.
- **Dart grid input**: a third input mode — S/D/T plus 1–20, 25, Bull and
  Miss, one tap per dart with the exact bed; more accurate than tapping a
  phone-sized dartboard and reachable by keyboard.
- **First-run checklist** on the home screen (profile, opponent, first 501).
- Load errors in Statistics and Dashboard say so and offer a retry — they
  used to look like "no matches yet".
- `SegmentedButton` and `ErrorState` primitives.

### Changed

- Clearer input buttons: numpad `C` clears the typed number, the visit
  actions read "Clear" and "Confirm" (visible on phones too), the dart slots
  are real buttons.
- Floating report buttons moved clear of the navigation bar and grew to 48 px.

## [0.11.0] - 2026-09-26

Using the app at the board: offline, awake, quicker to start, honest at the end.

### Added

- **The app works offline and updates itself.** The built service worker was
  never registered — no offline support, no updates. It is now, with an M3
  snackbar offering a new version; the offer waits while a game is on screen.
- **Install offer** on the home screen after the first finished match. The
  browser's install event is caught at startup instead of only while the
  settings page happened to be open; iOS gets the Share-sheet instructions.
- **The screen stays awake** on every game screen (Wake Lock, re-acquired
  after the tab was hidden).
- **Vibration feedback** on dart entry, confirm, bust and checkout. The
  vibration setting existed before, but nothing ever vibrated.
- **Mute button** in the X01 header; remembered, leaves the saved volumes alone.
- Spinner can be skipped, or a player picked to start.
- Match-end **undo snackbar** (8 s). The confirmation promised an undo the
  screen never showed.
- Winner screen lists **every player** with legs/sets, average, highest and
  180s, and opens this match's details. A rematch lets the other player start.

### Changed

- New games default to **501 double out** (was 301 without); the last
  settings, the last players and the input mode (numpad / quick) are remembered.
- A one-player start reuses one guest profile instead of creating a new
  "Guest 417" every time.
- Leaving a game goes through the router instead of reloading the whole app.
- Footer and floating report buttons are hidden on game screens.
- Online multiplayer is marked **Beta** (live throws are not implemented yet).
- The service worker no longer caches API responses (cached per URL, not per
  account); one web manifest instead of two contradicting ones; no portrait lock.

### Fixed

- "Show checkout hints" did nothing — hints always showed.
- Pressing Enter on a focused button committed a visit twice; Escape cleared
  the visit behind an open dialog; auto-repeat and browser shortcuts reached
  the game.
- Double-in / double-out are proper M3 switches.

## [0.10.0] - 2026-09-26

A correctness release: the numbers the app stores and shows are now right.

### Fixed — data that was lost or wrong

- **Finished matches never stored their winner.** The upsert branch of
  `POST /api/matches` wrote only game type, status and settings: every match
  landed without `winner`, `completed_at` and its final leg, so every
  "matches won" achievement query counted zero. Match persistence now lives in
  `server/services/matchStore.ts` and writes the whole match on every save.
- `highest_score`, `darts_thrown` and `first9_average` were stored as 0 for
  every player (the client sent `matchHighestScore` and never the other two).
- Leg and throw timestamps were written as ISO strings into INTEGER columns.
- `PUT /api/matches/:id` could not clear `winner` / `completed_at`, so an
  undone end of match stayed "won" in the database.
- **Ending, undoing and ending a match again counted it twice** in every
  player's career stats. Stats are counted once per match and rolled back when
  it is reopened; an abandoned match is no longer a played game.
- A corrected visit after an undo was not saved (the save key counted throws).
- Pausing sent two saves at once; the second hit a 409.
- **Heatmaps counted every human dart twice.**
- Saved Around-the-Clock, Shanghai and Cricket games were deleted on every
  reload — the restore ran while the player list was still empty.
- **Cricket overwrote a running X01 match**, posted itself as an X01 match and
  added a 0-average game to every player. It now keeps its own turn state, and
  confirmed visits can be undone.
- On a shared device the next account inherited the previous one's cache —
  personal bests, achievement progress and the queue of unsynced unlocks,
  which was then sent with the wrong token. The cache is per account now
  (the first account after the update takes over the old shared cache); signing
  out clears the device's running games.
- Achievement progress of several tiers updated in one check was lost; a
  failed load was never retried; failed meta-achievement unlocks were dropped
  instead of queued.
- Two quick settings changes overwrote each other. The dartboard-helper toggle
  was stored in the `enable_achievements_hints` column; it has its own column.
- The offline indicator deleted queued actions without sending them.

### Fixed — game rules

- **Undo in a sets match restored the legs of earlier sets**, so the next leg
  could win a set and the match on the spot. Legs are recounted per set.
- Undo now reaches back across a leg or set boundary and out of a match won by
  a checkout. Undoing the end of a checkout-won match no longer freezes the leg.
- **Double-in** was selectable but never applied. It is now.
- Undo within the one-second auto-advance window lost the darts it had brought
  back. Undo also steps over bot visits instead of letting the bot re-commit
  its old darts; bots clear leftover darts after a pause.
- A bot at the same seat after removing a player never started its turn.
- Leg achievements were only checked for the final leg of a match; a resumed
  match replayed a "leg won" animation.
- The caller announced "you require …" for bots after a resume.
- Knockout tournaments ended without a champion (an extra "final" nobody could
  reach). Brackets now handle any field size with byes; results credit each
  side's own legs.
- Training: Around the Clock, doubles and triples advance once per dart that
  hits in order; Bob's 27 scores the double's value (it added a flat 3 for any
  hit in the segment) and ends on the bull.

### Fixed — stability

- **"Maximum update depth exceeded" in the game screen**: achievement hints
  looped (new object → new callback → effect → setState → render).
- The online server could crash when a player left mid-game; chat accepted any
  room; the client reconnected (and lost its room) on every player update.
  Throws are range-checked and double-out applies online too.
- A corrupt saved match no longer crashes the app on load.

### Changed

- One `evaluateVisit()` (`src/utils/visit.ts`) decides remaining score, bust
  and checkout for the reducer, the game screen and the bot — it replaced six
  hand-written copies.

## [0.9.1] - 2026-08-28

### Fixed

- **E2E suite could never pass in CI** — two separate instances of the same
  ordering bug. Playwright starts `webServer` *before* `globalSetup`, but both
  the frontend build and the database seed lived in `globalSetup`:
  - `vite preview` came up with no `dist/` to serve, so the URL probe timed out
    after 60s;
  - the backend had already opened the database file that the seed then
    `unlink`s, so it kept reading the deleted inode, never saw the test user,
    and every login returned `401`.

  Both steps are now chained into their `webServer` commands, where Playwright
  guarantees the ordering, and `globalSetup` is retired. Neither fault
  reproduced locally, because a stale `dist/` and a leftover `e2e-test.db`
  papered over them; deleting both reproduces CI exactly, and the suite now
  passes 11/11 from a genuinely clean tree.
- Unit-test CI job installed root dependencies only, so the admin usage-stats
  suite could not resolve the backend's `better-sqlite3`. The workflow now
  installs `server/` dependencies too.
- Documentation link check no longer reports generated paths (`server/data/`,
  `dist/`, `coverage/`, `node_modules/`) as dangling — they are legitimately
  named in the docs but absent from a clean checkout, which is exactly what CI is.

## [0.9.0] - 2026-08-28

### 🧪 Test-Ausbau — und ein dabei gefundener Scoring-Bug

#### Behoben
- ⚠️ **`convertScoreToDarts` gab für 36 von 172 werfbaren Scores zu wenig zurück.**
  141 kam als 140 heraus, 146 als 140. Da `CONFIRM_THROW` den Wurf aus der
  Dart-Summe berechnet, **zog das Eintippen von 141 auf dem Numpad nur 140 ab**.
  Ursache: der Greedy-Aufbau verliert bei `Math.floor(x/3)` den Rest und kann
  drei Darts verbrauchen, während noch Punkte offen sind. Neu ist ein exakter
  Zerlegungs-Backstop, der nur einspringt, wenn die Greedy-Variante nicht
  aufgeht — die übrigen 136 Rekonstruktionen sind byte-identisch.

#### Hinzugefügt
- **+180 Tests** (512 → 692), Coverage 22 % → **24 %** Statements und
  69 % → **76 %** Branches. `src/utils/` von 55 % auf **75 %**.
- **Checkout-Tabelle als Property-Test**: jede der ~162 Routen muss exakt auf
  ihren Score summieren, auf einer Doppel enden und in drei Darts passen.
- **X01-Regelwerk** an den Kanten: Bust bei 1, bei Bogey-Zahlen, Double-Out,
  Bull als Doppel, Averages pro Dart statt pro Aufnahme.
- **Game-Reducer**: Zug-Ablauf, Dart-Limit, Undo über mehrere Aufnahmen,
  Bust-Behandlung, Leg- und Match-Abschluss.
- **Offline-Queue**: Retry-Politik (Aufgabe nach 5 Versuchen), TTL-Cache,
  Cache-Fallback bei Netzfehler.
- **Bot-Logik**: Monotonie der Level, gültige Darts über 35 000 Würfe,
  adaptive Level bleiben in ihrem Fenster.
- **Log-Ringpuffer**, **Theme-Wechsel**, **Debug-Export**, sowie die
  **Nutzungs-Aggregation gegen echtes SQLite** samt N+1-Wächter.

#### Geändert
- `collectUsageByUser` liegt jetzt in `server/src/services/usageStats.ts` —
  vorher steckte es in `routes/admin.ts` und war nicht testbar.
- Coverage-Schwellen in `vitest.config.ts` auf die neuen Werte angehoben.


### 📊 Admin: Nutzungs-Übersicht, Bug-Report-Zugang, Filter nach Nutzer

#### Hinzugefügt
- **Aktivitäts-Chart je Nutzer** im Admin Panel — 30-Tage-Balkendiagramm aus
  Matches **und** Trainings-Sessions, dazu die Gesamtzahl. Skaliert auf das
  eigene Maximum der Zeile: die Frage ist „wann war diese Person aktiv", nicht
  „wer ist am aktivsten". Ein ruhiger Tag bleibt als Grundstrich sichtbar.
  Screenreader bekommen die Zahlen im `<title>`, nicht nur ein Bild.
- **Spalte „Zuletzt aktiv"** — relative Angabe, eingefärbt nach Frische
  (grün ≤ 7 Tage, neutral ≤ 30, rot darüber), exaktes Datum im Tooltip.
- **Filter nach Nutzer** in den Tabellen für Bug Reports und Debug Flags.
- **`BugReportButton`** — der 🐞-Knopf unten links, für **jeden angemeldeten
  Nutzer**. Der admin-only Debug-Flag-Knopf sitzt daneben.
- **Tests**: +42 (470 → 512) für `utils/activity.ts`, `utils/reporters.ts` und
  `ActivitySparkline`.

#### Geändert
- `GET /api/admin/users` liefert zusätzlich `last_active`, `match_count`,
  `training_count`, `usage_count` und `activity` (30 Tageswerte, ältester
  zuerst). ⚠️ Zwei gruppierte Queries, **kein N+1** — die Tabelle wächst mit der
  Nutzerzahl.

#### Klarstellung
Bug-Reports standen **schon immer** jedem angemeldeten Nutzer offen
(`/api/bug-reports` trägt nur `authenticateToken`); admin-only sind die **Debug
Flags**. Gefehlt hat nicht die Berechtigung, sondern die Auffindbarkeit: der
Einstieg lag in einem zugeklappten Abschnitt der Einstellungen, während das
Debug-Flag einen Dauerknopf hatte. Beide sind jetzt gleichgestellt.

#### Behoben (Doku)
- Die englische README versprach „**Admin Rights** — Make other users
  administrators". Das geht seit der Allowlist nicht mehr und stand dort
  irreführend; ersetzt durch die tatsächliche Regel.
- Audio-Dateien standen mit „400+" in beiden READMEs — es sind 609.


### 🎨 Material 3 Expressive: eigenes Icon-Set, eigener Select, Spieler-Reihenfolge

Ersetzt die letzten beiden Stellen, an denen die Oberfläche **nicht** vom Design-System
gezeichnet wurde — Plattform-Emoji und das native `<select>` — und behebt eine Fokus-Regel,
die die Form jedes fokussierten Elements veränderte.

#### Hinzugefügt
- **Icon-Set** (`src/components/icons/`): 69 M3-Expressive-Glyphen. Die Geometrie wird von
  `tools/gen-icons.py` **gerechnet**, nicht getippt. `iconForEmoji()` bildet 427 Emoji auf
  Glyphen ab und gibt **nie** `undefined` zurück — genau diese Garantie erlaubt es den
  Aufrufstellen, ihr Emoji ersatzlos zu streichen.
- **`Select`** (`src/components/common/Select.tsx`): ersetzt alle 23 nativen `<select>`.
  Menü per Portal am `<body>` (z-60), generischer Werttyp, APG-Combobox-Tastatur inkl.
  Präfix-Sprung.
- **`AvatarPicker`**: kuratierte Icon-Auswahl statt der ~1900-Emoji-Palette.
- **`src/utils/playerOrder.ts`**: eine Sortierregel, einmal in `PlayerContext` angewandt.
- **Dokumentation**: neues [Design-System](docs/DESIGN_SYSTEM.md); `docsSync`-Testsuite,
  die Badges, Pfade, Links und Kommandos gegen den Code prüft.
- **Tests**: +160 (450 → 452 gesamt) — Icon-Set, `Select`, M3-Primitive, `gameStorage`,
  Heatmap-Mathematik, Spieler-Sortierung, Doku-Abgleich.
- **Coverage**: `@vitest/coverage-v8` ergänzt — `npm run coverage` war seit jeher
  dokumentiert, aber der Provider fehlte, das Kommando schlug immer fehl. Dazu Schwellen in
  `vitest.config.ts`, die Rückschritte scheitern lassen.

#### Geändert
- **Avatare** sind tonale Discs mit Icons. Gespeicherte Emoji-Avatare älterer Profile
  werden beim Rendern übersetzt — keine Migration, kein Datenverlust.
- **Achievement- und Bot-Daten** tragen Icon-Namen statt Emoji.
- **Bot-Namen** enthalten kein Emoji mehr. Vorher landete es im Namen und damit in der
  Datenbank, in der Match-Historie und in jedem Export.
- **Textfelder und Select-Trigger** stehen auf 12 px Radius statt der 4 px des
  M3-Standards — neben 16–28-px-Karten und Pill-Buttons las sich 4 px als Fremdkörper.
- **Spielerlisten** sortieren nach Konto-Typ, dann Anzahl Spiele, dann Name.

#### Behoben
- ⚠️ **Der geteilte Fokus-Ring trug `border-radius: inherit`.** Das rundet nicht die
  Kontur — es ersetzt den Radius des fokussierten **Elements** durch den seines Elternteils.
  Da `:focus-visible` als Klasse zählt, war die Regel `(0,1,0)` und gewann den Gleichstand
  gegen `.m3-button`/`.m3-text-field` über die Import-Reihenfolge. Gemessen: Pill-Button
  `9999px → 913px`, Textfeld `12px → 0px` beim Tastaturfokus.
- **Dreifacher Fokus-Ring** am Textfeld (Border + Inset-Shadow + globale Outline) ist jetzt
  **ein** Ring.
- **Typeahead-Anker** wurde bei starkem Neurendern schal — liegt jetzt im Ref.
- **Doku-Fehler**, gefunden von der neuen `docsSync`-Suite: englische README auf Version
  0.8.3 statt 0.8.5, deutsche Fußzeile auf 0.8.4, defektes Hero-Bild in der englischen
  README, Link auf ein nicht existierendes `PWA.md`, zwei tote Links in `ARCHITECTURE.md`,
  deutsche Absätze mitten in der englischen README, „20 Tests"/„294 Tests"-Angaben.


### 🎨 Material 3 Expressive Redesign

Komplette Umstellung der App auf **Material 3 Expressive** — neues Design-Token-Fundament + Primitiv-Bibliothek, alle ~60 Screens migriert.

- **Token-Layer** (`src/styles/m3.css`): vollständige M3-Farbrollen (primary / secondary / **tertiary** = vibrantes Lila als Akzent / error / success + Surface-Container-Stufen + on-colors + outline) für Dark- und Light-Schema, Shape-Scale, 5-stufige Elevation, Motion-Springs/Easing, State-Layer-Opacitäten und die M3-Type-Scale. Eingebunden über `ThemeManager` (Klasse auf `<html>`/`<body>`).
- **Tailwind-Tokens**: `bg-surface*`, `text-on-surface[-variant]`, `bg-*-container`/`text-on-*-container`, bare Roles (`bg-primary`/`bg-success`/`bg-tertiary`…), `border-outline[-variant]`, `rounded-m3-*`, `shadow-m3-1..5`. Type-Scale als CSS-Klassen (`m3-display/headline/title/body/label-*`). Inter-Font via Google Fonts geladen.
- **Primitiv-Bibliothek** (`src/components/common/`): `Button` (7 Varianten, Pill + Press-Shape-Morph + State-Layer), `IconButton`, `Fab`, `Card`, `TextField`, `Switch`, `Chip`, `Dialog`. `BackButton` auf M3 (tonal) umgestellt.
- **Motion** (`src/utils/motion.ts`): M3-Expressive Spring-Configs für framer-motion (Overshoot/Bounce) + Presets (`enterRise`, `staggerChild`, `pressable`, `dialogMotion`).
- **App-Shell-Fix**: Root-Wrapper nutzte ein `dark:`-Gradient, aber das Theme-System setzt `.modern` (nie `.dark`) — alle `dark:`-Varianten waren wirkungslos. Shell jetzt token-basiert (`bg-surface`), `html`/`#root` ebenfalls token-getönt (kein weißer Rand mehr unter Vollbild-Screens).
- Reine Präsentations-Migration: keine Logik-/Handler-/Reducer-Änderungen. Bundle bleibt auf Baseline (~147 KB gz), 294 Tests grün. Game-Logik (Bot-Refs, Undo-Timer, Dispatch-Reihenfolge, Navigation) byte-identisch.

### ✨ Material 3 Expressive Motion (Animationen)

App-weiter Animations-Pass auf Basis des Motion-Systems (`src/utils/motion.ts`). Alles rein präsentational, Bundle weiter auf Baseline (~147 KB gz), 294 Tests grün.

- **Global**: `<MotionConfig reducedMotion="user">` (`App.tsx`) → **jede** framer-motion-Animation respektiert `prefers-reduced-motion`.
- **`AnimatedNumber`** (neues Primitiv): überdämpfte Spring-Zahl-Transition (kein Overshoot/Jitter), reduced-motion-aware — „tallyt" zum neuen Wert.
- **Schnelles Match**: Darts poppen mit Spring in ihre Slots; Numpad-Tasten mit Tap-Feedback (active-scale); Restscore via `AnimatedNumber`; aktiver Spieler federt mit Expressive-Spatial-Spring (statt flachem Tween); Setup-Spielerkarten federn bei Hover/Tap; Winner-Screen (Gold-Panel-Entrance, Trophäen-Pop mit Rotation, gestaffelte Stat-Karten); CheckoutSuggestion gleitet/faded rein.
- **Dashboard**: KPI-Zahlen zählen beim Laden hoch (async) + gestaffelte Karten-Entrance.
- **Listen/Grids**: gestaffelte Entrance auf Achievements, Leaderboard, Global-Leaderboard, Spielerverwaltung, Statistiken, Training-Stats, Match-Historie, Turniere. Große Listen mit gedeckeltem Stagger-Delay (`Math.min(index, 10–12)`).

### 🐞 Fixes (Redesign-Nacharbeiten)

- **State-Layer vs. absolute Kinder**: `.m3-state-layer > * { position: relative }` überschrieb (gleiche Spezifität, später geladen) Tailwinds `.absolute` → absolut positionierte Kinder (z. B. das MainMenu „10"-Badge auf der *Spiel-fortsetzen*-Kachel) wurden zu `position: relative` + `flex` und zogen sich auf volle Breite. Fix: Selektor in `:where(.m3-state-layer) > *` gewrappt (Spezifität 0) → Positions-Utilities am Kind gewinnen, statischer Content wird weiterhin über das Overlay gehoben. Global für alle Karten/Buttons/Chips.
- **Zurück-Button-Abstand vereinheitlicht**: `BackButton` umschließt sich im Block-Modus (Default) mit `mb-6`, sodass der Abstand zur Überschrift auf allen Screens gleich ist; Flex-Header-Zeilen nutzen den neuen `inline`-Prop (kein Wrapper, Abstand kommt von der Zeile). Vorher: Standalone-Buttons ohne Abstand, Header-Zeilen mit `mb-6` → inkonsistent.

### 🐛 Bugfixes (Code-Review)

Echte Bugs aus einem Code-Review behoben (Stabilität, Scoring, Sync). Build auf Baseline (~148 KB gz), 294 Tests grün, Frontend- + Server-tsc sauber.

- **Error Boundary**: Top-Level-`ErrorBoundary` umschließt `<App>` (`main.tsx`). Vorher führte jeder Render-Fehler (kaputtes `JSON.parse` bei Match-Reconstruction, fehlgeschlagener Lazy-Chunk) zum **Weißen Bildschirm** ohne Recovery — jetzt M3-Recovery-Screen mit Neu-laden/Hauptmenü.
- **Session-Ablauf**: `apiClient` hängt jetzt den HTTP-`status` an geworfene Errors und feuert bei **401 auf authentifizierte Requests** ein globales `auth:unauthorized`-Event → `AuthContext` loggt aus + leitet zum Login. Vorher konnte das Token mitten in der Session ablaufen und **alle** Schreibvorgänge schlugen still fehl.
- **GameContext 409-Erkennung war tot**: prüfte das nicht existierende `.response.status` → griff nie. Liest jetzt `err.status` → kein POST-Thrash mehr beim Match-Anlegen.
- **ScoreInput Keyboard-Stale-Closure**: `editingDartIndex` fehlte in den Effect-Deps → Keyboard-Enter im Edit-Modus konnte den falschen Zweig treffen. Dep ergänzt.
- **ATC/Shanghai Undo**: `restoringRef` blieb auf `true` hängen, wenn eine Runde mit < 3 Darts wiederhergestellt wurde → der nächste echte 3-Dart-Wurf wurde nicht auto-bestätigt. Flag wird jetzt nur bei vollem 3-Dart-Restore gesetzt.
- **Bot-Bust-Logik**: berücksichtigt jetzt auch Bogey-Zahlen (169/168/166/165/163/162/159) wie `isBust()` → Bot stellt sich nicht mehr auf einen unmöglichen Finish, den das Spiel dann als Bust voidet.
- **Heatmap-Streuung deterministisch**: `Math.random()` in einem `useMemo` (unrein) ließ die Punkte bei jedem Re-Render neu „springen" → jetzt seed-basierter PRNG (`segment+multiplier+i`).
- **Achievement-Zeitstempel** (Server): Unlock-Upsert nutzt `ON CONFLICT … COALESCE(unlocked_at, …)` statt `INSERT OR REPLACE` → der ursprüngliche `unlocked_at` wird beim Re-Sync nicht mehr auf „jetzt" überschrieben. *(Server-Change — geht erst mit dem nächsten Server-Deploy live.)*

**Bewusst aufgeschoben (kein Crash-Bug):** Offline-Schreibqueue ist toter Code (Banner „lokal gespeichert" stimmt nicht — Feature-/UX-Entscheidung); Set-Modus ist latent kaputt (kein UI, `setsToWin` hart auf 1).

### 🔊 Audio

#### Leg/Match-Ansage war pseudo-"global gezählt"
- `audioSystem.announceCheckout` bekam bisher den **Checkout-Score** als ersten Parameter und spielte daraus `gameshot/legs/{N}.mp3` ab — diese Dateien sagen aber "and the **Nth** leg", nicht den Score. Resultat: 100-Checkout → "and the **100th** leg".
- Parameter umbenannt zu `legOrSetNumber`. `GameContext` übergibt jetzt die Leg-Sequenz innerhalb des aktuellen Matches (`updatedMatch.legs.length`) bzw. die Set-Sequenz.
- Für `'match'` wird die Nummer komplett ignoriert — nur `texts/gameshotandthematch.mp3` läuft (vorher zusätzlich ein redundantes `gameshot.mp3`).
- Fallback: fehlt `legs/{N}.mp3` (z. B. N > 30), läuft die generische `texts/gameshot.mp3`.

#### Bust mit Score-Ansage
- `announceBust(thrownScore?)`: spielt jetzt zuerst die geworfene Summe (`caller/{N}.mp3`) und dann `caller/0.mp3` ("No score"). Vorher war der Wurfwert auf Bust akustisch verschluckt.

### 🎯 X01-Eingabe

#### Numpad Enter = Wurf bestätigen
- Im Numpad-Modus: Zahl tippen + Enter füllt die Dart-Slots **und** commitet den Wurf in einem Schritt. Vorher: Enter + extra OK-Klick.
- Edit-Modus (Slot anklicken) bleibt unverändert — Enter heisst dort "Set" und ersetzt nur den ausgewählten Dart.
- Race-Sicher implementiert via `pendingConfirm`-State + `useEffect` auf `currentThrow.length` (kein `setTimeout(0)`-Hack).

#### ScoreInput über dem Dartboard
- Numpad-Eingabe steht jetzt zuoberst in der Mittel-Spalte. Dartboard-Helper rutscht unter Checkout-Suggestion.

### 🌐 Infrastruktur

#### nginx-Cache-Header für stateofthedart.com
- Bisherige Config hatte 3 widersprüchliche `Cache-Control`-Header für JS/CSS und gar keinen für `index.html` → Browser cachte HTML mit alten Asset-Hashes → 404s auf gelöschte Chunks nach Deploy.
- Neue Regel:
  - `/assets/*` (hashed) → `public, max-age=31536000, immutable`
  - `/index.html` und `/` → `no-cache, no-store, must-revalidate`
  - `/sw.js` und `workbox-*.js` → `no-cache`
- Damit holt der Browser nach jedem Deploy frisches HTML mit korrekten Asset-Refs.

### ⚡ Performance

#### Initial Bundle (gz): 198 KB → 147 KB (-26 %)
- `xlsx`, `jspdf`, `jspdf-autotable` werden dynamisch geladen — Settings + StatsOverview ziehen nicht mehr 688 KB transitiv
- `html2canvas` (71 KB gz) jetzt on-demand beim Bug-Report / Debug-Flag
- `canvas-confetti` zentralisiert in `src/utils/celebration.ts` (lazy)
- `react-confetti` via `React.lazy` + `<Suspense>` (lädt nur beim Sieg)

#### Recharts on-Demand
- `GameScreen` lädt **108 KB gz Recharts nicht mehr eager** — Chart erscheint erst beim Toggle "Wurf-Statistik" via neues `ThrowChart.tsx`
- `MatchHistoryPage`: gleiches Pattern via `MatchChart.tsx`, Chunk -45 % (27.4 → 14.95 KB)

#### PWA Precache: 33 MB → 3.7 MB (-89 %)
- `.mp3` aus `globPatterns` entfernt — Audio läuft weiter über `runtimeCaching` (CacheFirst, 30 Tage)

#### React-Memo-Pässe
- `Dartboard`, `PlayerScore` mit `React.memo`
- `GameScreen` Handler (`handleDartHit`, `handleRemoveDart`, `handleClearThrow`) mit `useCallback`
- `dartboardHighlights` als stabile `useMemo`-Referenz
- `AchievementsScreen`: inline `renderAchievementCard` → `React.memo`'d `AchievementCard` (463 Karten skippen Re-Render bei stabilen Props)

### 🧪 Testing

#### Playwright E2E Framework (`e2e/`)
- 10 Tests / ~26 s end-to-end gegen `vite preview` + isoliertes Backend (`server/data/e2e-test.db`)
- `global-setup` rebuildet Frontend mit `VITE_API_URL=http://localhost:3001` und seedet Test-User + Tenant
- Workers serial, Service Worker geblockt (verfälscht Network-Assertions)
- CI-Workflow `.github/workflows/e2e.yml` mit HTML-Report-Artifact (7 Tage)
- Regression-Guards: Asset-Count-Limit + No-Heavy-Chunks-Eager schützen die Bundle-Wins

### 🔧 Geändert
- Vitest excludiert `e2e/**` (Playwright owns es)
- `npm run test:e2e` / `:ui` / `:report` Scripts hinzugefügt
- `ANALYZE=true npm run build` emittet `dist/bundle-stats.html` (`rollup-plugin-visualizer`)
- `server/dist/` aus Git entfernt (Build-Artefakte gehören nicht ins Repo)
- Achievement-Count-Test korrigiert (463 statt 464)

### 🎨 UI-Konsistenz

#### `<BackButton>` Component (`src/components/common/BackButton.tsx`)
- 29 inline `<button>+<ArrowLeft>+t('common.back')` Blöcke ersetzt durch einheitliche Komponente
- Single Source of Truth für den Style — keine zukünftige Drift mehr möglich
- Props: `onClick`, optional `label` (default: `t('common.back')`), `inline` für zentrierte Layouts
- 2 OnlineMultiplayer-Outlier (`text-gray-400`-Style statt glass-card) auf Konvention korrigiert
- Netto: 29 Dateien, **+120 / -247 Zeilen** (Deduplizierung)
- Ausnahme: ATC/Shanghai/Cricket In-Game-Back-Buttons (`px-3 py-2`) bleiben inline — bewusst kompakter

#### Token-Normalisierung `green-*` → `success-*`
- `PlayerScore` active ring: `ring-green-500` → `ring-success-500`
- ATC Hit-Indicator + Completed-Slot-Badge: `green-500/*` → `success-500/*`
- Status-Badges ("resolved") bleiben raw green — semantisch korrekt

## [0.3.1] - 2026-02-01

### 🐛 Behoben

#### Navigation "Zurück zum Hauptmenü" aus laufendem Spiel
- **Weißer Bildschirm beim Pausieren** - ERR_INSUFFICIENT_RESOURCES behoben
  - Problem: `window.location.href` verursachte vollständigen Page-Reload
  - Alle Lazy-Loaded Chunks wurden gleichzeitig geladen → Browser-Ressourcen erschöpft
  - Lösung: Verwendung von `window.location.href = '/'` mit deaktiviertem Rate-Limiting
  - Debug-Logs hinzugefügt für Troubleshooting

#### Infinite Loop in AchievementContext
- **Hunderte API-Requests pro Sekunde** - Race Condition behoben
  - Problem: `loadedPlayers` State wurde async aktualisiert
  - Mehrere API-Calls starteten bevor der erste fertig war
  - Lösung: Verwendung von `useRef` statt `useState` für Loading-Tracking
  - Refs werden synchron aktualisiert → keine Race Conditions mehr

#### Rate Limiter Skip-Logik
- **Auth-Routes wurden nicht übersprungen** - Pfad-Prüfung korrigiert
  - Problem: Skip-Funktion prüfte `/api/auth/` statt `/auth/`
  - Bei Mount auf `/api/` ist `req.path` relativ (z.B. `/auth/me`)
  - Lösung: Prüfung auf `/auth/` und `/matches` für relative Pfade

#### Rate Limiter temporär deaktiviert
- **429 Too Many Requests** verhinderte normale App-Nutzung
  - Rate Limiter komplett deaktiviert für Debugging
  - Nginx Rate-Limiting kann bei Bedarf aktiviert werden
  - TODO: Re-enable mit besserer Konfiguration

### 🔧 Geändert

#### AuthContext
- **Kein Logout mehr bei 429 Errors** - Nur bei echten Auth-Fehlern (401, 403)
  - Rate-Limit oder Netzwerk-Fehler entfernen Token nicht mehr
  - Bessere Fehlerbehandlung mit Status-Code-Prüfung

#### GameContext
- **Verhindert doppelte Match-Save-Requests** beim Pausieren
  - `matchSavingRef` verhindert parallele Speicher-Operationen
  - Besseres Error-Handling für 429-Responses

## [0.3.0] - 2026-02-01

### ✨ Neue Features

#### 🕐 Around the Clock Spielmodus
- Triff Zahlen 1-20 der Reihe nach
- Optional mit Bull (25) als Finale
- Konfigurierbare Optionen:
  - Doubles erlaubt
  - Triples erlaubt
  - Bull ein/ausschließen
- Live-Timer und Dart-Zähler
- Fortschrittsanzeige mit farbigen Markern
- Mehrspieler-Unterstützung (1-4 Spieler)

#### ⚡ Shanghai Spielmodus
- Bonus-Runden-basierter Spielmodus
- Jede Runde zielt auf eine bestimmte Zahl (z.B. 1-7, 1-20)
- Punktesystem:
  - Single = Zahl × 1
  - Double = Zahl × 2
  - Triple = Zahl × 3
- **SHANGHAI** (Single + Double + Triple derselben Zahl) = Sofortiger Sieg!
- Konfigurierbare Startnummer (1, 5, 10, 15)
- Konfigurierbare Rundenanzahl (5, 7, 10, 15, 20)
- Live-Rangliste mit Medaillen

#### 🌐 Online Multiplayer
- WebSocket-basierte Echtzeit-Kommunikation (Socket.IO)
- Lobby-System:
  - Räume erstellen (öffentlich/privat)
  - Räume beitreten
  - Spielerliste in Echtzeit
- Raum-Einstellungen:
  - Startscore (301, 501, 701)
  - Legs zum Gewinnen
  - Privat/Öffentlich
- In-Game Features:
  - Live-Chat
  - Echtzeit-Spielstand
  - Host-Kontrolle
- Bis zu 4 Spieler pro Raum

#### 🤖 Verbesserte Bot-KI
- Neue Bot-Persönlichkeiten:
  - 🔥 Aggressiv - Hohes Risiko, hohe Belohnung
  - 🛡️ Defensiv - Konsistente Punktzahl
  - ⚖️ Ausgewogen - Allrounder
  - 💎 Nervenstark - Beste Leistung unter Druck
- Persönlichkeits-Modifikatoren:
  - Triple-Bonus
  - Checkout-Bonus
  - Druck-Modifikator
  - Konsistenz-Varianz

### 🔧 Technische Änderungen
- Socket.IO Integration im Backend
- Neuer WebSocket-Port für Echtzeit-Kommunikation
- Bot-Logik mit Spielstilen erweitert

### 📦 Neue Abhängigkeiten
- `socket.io` (Backend)
- `socket.io-client` (Frontend)

## [0.2.0] - 2026-01-31

### ✨ Neue Features

#### 🎯 Cricket-Modus
- **Vollständiger Cricket-Spielmodus** implementiert
  - Zahlen 15-20 und Bull müssen 3x getroffen werden
  - Triple = 3 Marks, Double = 2 Marks, Single = 1 Mark
  - Punkte sammeln nach dem Schließen (solange Gegner offen)
  - Gewinner: Alle Zahlen geschlossen + meiste Punkte
- **Cricket-Scoreboard** mit Mark-Anzeige (/, X, ⊗)
- **Schnelle Eingabe** über dedizierte Cricket-Buttons
- **Winner-Konfetti** bei Spielende

#### 🏆 Turniersystem
- **Knockout-Modus** (Single Elimination)
  - 4-16 Spieler unterstützt
  - Automatische Bracket-Generierung
  - Gewinner rückt in nächste Runde vor
- **Round Robin-Modus** (Jeder gegen jeden)
  - 3-8 Spieler unterstützt
  - Automatische Paarungsgenerierung
  - Tabelle mit Siegen, Niederlagen, Leg-Differenz
- **Live-Tabelle** mit Medaillen (🥇🥈🥉)
- **Match-Scoring** direkt im Turnier
- **Turniersieger-Anzeige** mit Konfetti

#### 📴 Offline-First PWA
- **IndexedDB-basierte Datenspeicherung** für Offline-Nutzung
- **Pending Actions Queue** - Aktionen werden gespeichert und später synchronisiert
- **Offline-Indicator** zeigt Verbindungsstatus
- **NetworkFirst API-Caching** für Players, Matches, Settings
- **Auto-Sync** beim Wiederherstellen der Verbindung
- **Verbesserte Service Worker Konfiguration**
  - NavigateFallback für Offline-Navigation
  - Font-Caching (Google Fonts)
  - Erweiterte Audio-Cache (500 Einträge)

### 🔧 Verbesserungen
- **Bull-Größen angepasst** für bessere Touch-Eingabe
  - Inner Bull (50): 5.5% des Radius
  - Outer Bull (25): 12% des Radius
- **Pausierte Matches** werden korrekt gespeichert und können fortgesetzt werden
- **Pausierte Match-Anzeige** im Hauptmenü mit Spielernamen
- **Repository-Struktur** nach Industriestandard
  - Issue Templates (Bug Report, Feature Request)
  - Pull Request Template
  - CONTRIBUTING.md
  - CODE_OF_CONDUCT.md
  - LICENSE (MIT)

### 📦 Neue Abhängigkeiten
- `canvas-confetti` - Konfetti-Animationen
- `idb` - IndexedDB Wrapper für Offline-Sync

## [0.1.11] - 2026-01-31

### ✨ Hinzugefügt

#### Professionelle Heatmap mit Polarkoordinaten-Histogramm
- **Feinere Granularität** - 1440 Zellen statt 82 Standard-Felder
  - 20 konzentrische Ringe (radiale Bins)
  - 72 Winkelsegmente (5° pro Segment)
  - Zeigt systematische Abweichungen (zu hoch/tief, links/rechts)
- **Gaussian Blur (15px)** - Smooth Übergänge für professionellen Look
  - 2D-Histogramm wird mit Gaussian-Blur geglättet
  - Power-Kurve für besseren Kontrast
- **Cluster-Analyse** - Wissenschaftliche Visualisierung
  - **Fadenkreuz (⊕)** - Zeigt gewichteten Schwerpunkt aller Würfe
  - **Gestrichelter Kreis (○)** - Streuungsradius (Standardabweichung)
  - Visualisiert Präzision des Spielers
- **Neue Statistik-Karten** - Detaillierte Analyse
  - Cluster-Zentrum: "Sehr präzise" / "Präzise" / "Gestreut"
  - Streuungsradius: % vom Scheibendurchmesser
  - Triple-Rate: % aller Würfe auf Triple-Felder
  - Double-Rate: % aller Würfe auf Double-Felder
  - Bull-Rate: % auf Bull + Outer Bull (mit separater Inner-Bull-Rate)
- **Farbcodierung** - 6-stufiger Gradient
  - Blau (kalt) → Cyan → Grün → Gelb → Orange → Rot (heiß)
  - Halbtransparent für sichtbare Dartscheibe

### 🔧 Geändert

#### Heatmap-Komponente
- Alte Version gesichert in `DartboardHeatmapBlur.backup.tsx`
- Komplett neu geschrieben mit Polarkoordinaten-System
- Optimierte Canvas-Rendering-Pipeline
- Verbesserte Legende mit Erklärung der Overlay-Elemente

## [0.1.10] - 2026-01-31

### ✨ Hinzugefügt

#### Suchfunktion & Pagination für Spielerliste
- **Live-Suche nach Spielernamen** - Filtert Spielerliste in Echtzeit
- **Pagination** - Blättere durch Seiten mit 10/20/50/100 Items pro Seite
- **Vorherige/Nächste Buttons** - Einfache Navigation zwischen Seiten
- **Seitenzahlen** - Intelligente Anzeige (max. 5 Seiten sichtbar)
- **Items pro Seite wählbar** - Dropdown für individuelle Einstellung
- **Gefilterte Anzahl** - Zeigt "von X Spielern"
- **Empty State** - "Keine Spieler gefunden" bei Suche

#### Suchfunktion & Pagination für Match-Historie
- **Multi-Kriterien-Suche** - Filter nach Gegner, Datum oder Spieltyp
- **Pagination** - Blättere durch Seiten mit 10/20/50/100 Items pro Seite
- **Vorherige/Nächste Buttons** - Einfache Navigation zwischen Seiten
- **Seitenzahlen** - Intelligente Anzeige (max. 5 Seiten sichtbar)
- **Items pro Seite wählbar** - Dropdown für individuelle Einstellung
- **Gefilterte Anzahl** - Zeigt "von X Matches"
- **Empty State** - "Keine Matches gefunden" bei Suche

#### Wurfverlauf im MatchDetailModal
- **Detaillierter Wurfverlauf** - Zeigt alle Würfe pro Spieler aus allen Legs
- **Gleiche Formatierung wie im GameScreen** - Konsistente Darstellung
- **Collapsible Sektion** - Expand/Collapse für bessere Übersicht
- **Farbcodierung** - 140+ orange, 100+ blue, BUST rot
- **Dart-Kombinationen** - T20, D16, S5, Miss mit Farbcodierung

#### Größere Dartscheibe im GameScreen
- **Größe erhöht** - 320px → 480px (+50%)
- **Container angepasst** - max-w-sm → max-w-lg
- **Bessere Eingaben** - Größere Klick-/Touch-Bereiche
- **Bessere Lesbarkeit** - Größere Zahlen und Segmente

### 🔧 Geändert

#### Performance-Optimierungen
- **useMemo für Filterung** - Performante Suche ohne Re-Renders
- **Automatisches Zurücksetzen** - Seite 1 bei neuer Suche
- **Responsive Pagination** - Intelligente Seitenzahl-Anzeige

## [0.1.9] - 2026-01-31

### ✨ Hinzugefügt

#### Klickbare Spieler-Listeneinträge
- **Gesamter Listeneintrag führt zur Detailansicht** - Verbesserte UX
  - Problem: Nur das Auge-Icon führte zur Detailansicht
  - Lösung: Gesamter Listeneintrag ist jetzt klickbar (cursor-pointer)
  - Klick auf Eintrag → navigiert zu `/players/{playerId}`
  - Buttons haben `stopPropagation()` um Konflikte zu vermeiden
  - Avatar-Button hat auch `stopPropagation()` für Emoji-Picker
  - **Feature**: Bessere Benutzerfreundlichkeit, intuitivere Navigation

## [0.1.9] - 2026-01-31

### 🐛 Behoben

#### Achievement-Speicherung (HIGH Priority)
- **Achievements werden jetzt korrekt gespeichert und angezeigt**
  - Problem: Achievements wurden nach Spielende angezeigt, aber nicht auf der Achievements-Seite gespeichert
  - Lösung: Merge-Logik für localStorage und API-Daten beim Laden
  - Verhindert Überschreibung von lokal freigeschalteten Achievements
  - Achievements werden jetzt korrekt aus beiden Quellen zusammengeführt
  - **Fix**: Achievements gingen beim Seiten-Reload verloren
  - **Jetzt**: Achievements bleiben dauerhaft erhalten

#### Rekord Score UNDO (MEDIUM Priority)
- **Statistiken werden beim UNDO korrekt zurückgesetzt**
  - Problem: 180 wurde als höchster Score gewertet, auch nach UNDO
  - Lösung: Vollständige Neuberechnung aller Statistiken beim UNDO_THROW
  - matchHighestScore wird neu berechnet aus allen verbleibenden Würfen
  - match180s, match171Plus, match140Plus werden korrekt zurückgesetzt
  - matchAverage wird neu berechnet
  - Checkout-Versuche und Checkouts werden neu gezählt
  - **Fix**: Statistiken blieben nach UNDO falsch
  - **Jetzt**: Alle Statistiken werden korrekt zurückgesetzt

#### Match-Ende rückgängig machen (HIGH Priority)
- **Versehentlich beendete Matches können fortgesetzt werden**
  - Problem: Versehentlich beendetes Match konnte nicht fortgesetzt werden
  - Lösung: UNDO_END_MATCH Action hinzugefügt
  - Button zum Rückgängigmachen wird angezeigt, wenn Match beendet wurde
  - Match-Status wird von 'completed' zurück auf 'in-progress' gesetzt
  - **Fix**: Keine Möglichkeit, Match-Ende rückgängig zu machen
  - **Jetzt**: Match kann wieder fortgesetzt werden

#### Verlaufsanzeige beim UNDO (MEDIUM Priority)
- **Preview-Panel zeigt entfernte Würfe an**
  - Problem: Keine Anzeige der entfernten Würfe beim UNDO
  - Lösung: Temporäres Preview-Panel zeigt die entfernten Würfe
  - Zeigt alle Würfe des Spielers, die durch UNDO entfernt wurden
  - Format: Wurf #, Dart-Kombinationen, Score
  - Auto-Hide nach 3 Sekunden
  - **Feature**: Hilft beim Rekonstruieren des Verlaufs

#### Finish Marker
- **Finish Marker sollten bereits korrekt funktionieren**
  - checkoutSuggestion wird als highlightedSegments an Dartboard übergeben
  - isHighlighted-Funktion prüft korrekt mit T/D/S-Notation
  - Doppel-Segmente werden gelb hervorgehoben beim Checkout

### 🔧 Geändert

#### AchievementContext
- Merge-Logik für localStorage und API-Daten beim Laden
- Verhindert Überschreibung von lokal freigeschalteten Achievements
- Bevorzugt neuere Unlock-Daten bei Konflikten

#### GameContext
- UNDO_THROW berechnet jetzt alle Statistiken vollständig neu
- UNDO_END_MATCH Action hinzugefügt für Match-Ende rückgängig machen
- Verbesserte Statistik-Berechnung beim UNDO

#### GameScreen
- Undo-End-Match-Button wird angezeigt, wenn Match beendet wurde
- Preview-Panel für entfernte Würfe beim UNDO
- Verbesserte UX für Match-Management

### 🐛 Behoben

#### Heatmap-Visualisierung
- **Heatmap wird wieder korrekt angezeigt** - Koordinaten-Generierung aus Segment-Zählungen
  - Problem: Komponente erwartete x/y-Koordinaten-Arrays, Datenbank speichert nur Segment-Zählungen
  - Lösung: Automatische Koordinaten-Generierung aus Segment-Keys (z.B. `{"3x20":440}`)
  - Unterstützt alle Formate: `"3x20"`, `"20-3"`, `"20x3"`
  - Berechnet Winkel basierend auf Segment-Position (Segment 20 oben = -90°)
  - Bestimmt Radius basierend auf Multiplier (Triple/Double/Single)
  - Fügt kleine Zufallsvariationen hinzu (±2° Winkel, ±2% Radius) für Blur-Effekt
  - Unterstützt auch vorhandene Koordinaten-Arrays (Backward-Compatible)
  - **Fix**: Heatmap wurde nicht angezeigt, weil keine Koordinaten vorhanden waren
  - **Jetzt**: Funktioniert für alle Spieler, auch mit Segment-Zählungen aus Datenbank

#### Player Avatar Design
- **Anfangsbuchstabe mit schöner Schrift** - Professionelles Avatar-Design
  - Großer Anfangsbuchstabe des Namens in geschwungener Schrift
  - Gradient-Hintergrund (Primary → Accent → Success)
  - Text-Shadow und Glow-Effekte für bessere Lesbarkeit im dunklen Theme
  - Emoji als kleiner Badge unten rechts
  - Schrift: 'Brush Script MT', 'Lucida Handwriting', cursive
  - **Verbesserung**: Avatar hebt sich jetzt deutlich vom Hintergrund ab

#### Achievements-Anzahl
- **Korrekte Achievements-Anzahl angezeigt** - Dynamische Anzahl statt hardcodiert
  - Alle hardcodierten "20" durch `ACHIEVEMENTS.length` ersetzt
  - PlayerProfile.tsx: 3 Stellen aktualisiert
  - Leaderboard.tsx: 1 Stelle aktualisiert
  - Aktuelle Anzahl: 145 Achievements (wird automatisch aktualisiert)
  - **Fix**: Zeigte immer "20" statt der tatsächlichen Anzahl
  - **Jetzt**: Zeigt korrekt alle verfügbaren Achievements

#### Achievement-Synchronisation
- **Freigeschaltete Achievements gehen nicht mehr verloren** - API-Integration für Persistenz
  - Achievements werden jetzt korrekt aus der API geladen
  - On-demand Loading: Lädt pro Spieler beim ersten Zugriff
  - Unlock-Sync: `unlockAchievement()` sendet sofort zur API
  - Progress-Sync: `checkAchievement()` synchronisiert Fortschritt
  - localStorage als Fallback für Offline-Support
  - **Fix**: Vorher nur localStorage → Beim Reload verloren
  - **Jetzt**: API als Source of Truth → Achievements bleiben erhalten

---

## [0.1.8] - 2026-01-22

### ✨ Hinzugefügt

#### User Guide System
- **Umfassende In-App Anleitung** - 10 Sektionen mit detaillierter Dokumentation
  - Neue "Anleitung" Card im Hauptmenü mit BookOpen-Icon
  - Vollständiges UserGuideModal mit Sidebar-Navigation
  - **Sektionen:**
    1. Übersicht - Hauptfunktionen und Vorteile
    2. Quickstart - 4-Schritte-Anleitung für neue Nutzer
    3. Spiel-Modi - 501, Cricket, Around the Clock, Bot-Gegner
    4. Spieler - Spielerverwaltung, Haupt-Profil, Profile
    5. Training - Alle 6 Trainingsmodi erklärt
    6. Statistiken - Heatmap, Charts, Checkout-Stats, Export
    7. Achievements - Kategorien, Beispiele, Benachrichtigungen
    8. Einstellungen - Audio, Theme, Sprache, PWA-Installation
    9. Admin - Benutzerverwaltung, Abos, Bug-Reports
    10. Tipps & Tricks - Anfängertipps, Stats-Nutzung, Shortcuts
  - Glass-card Styling mit responsivem Layout
  - Click-outside zum Schließen
  - Direkter Zugriff aus dem Hauptmenü

#### Training Player Selection
- **Spielerauswahl vor Training** - Wähle aus, welcher Spieler trainiert
  - Player-Selection-Screen mit Avatar, Name und Average
  - Nur echte Spieler können trainieren (Bots gefiltert)
  - Training-Würfe werden automatisch in Heatmap des gewählten Spielers gespeichert
  - Unterstützt alle 6 Trainingsmodi

#### Database Backup System
- **Automatisierte SQLite-Backups mit Rotation** - Verhindert VPS-Speicher-Überlastung
  - `backup-db.sh` - Tägliche Backups um 3:00 Uhr via Cronjob
  - 7-Tage-Retention (automatische Löschung alter Backups)
  - VACUUM INTO für Kompression und Integrität
  - Timestamped Filenames: `state-of-the-dart_YYYY-MM-DD_HH-MM-SS.db`
  - `restore-db.sh` - Sicheres Restore mit Rollback-Funktion
  - Detaillierte Dokumentation in `BACKUP.md`

#### Admin Subscription Management
- **Erweiterte Abo-Verwaltung** - Volle Kontrolle über User-Subscriptions
  - Subscription Edit Modal mit Status-Dropdown (expired, trial, active, lifetime)
  - Plan-Dropdown (monthly, annual, lifetime)
  - Expiration Date Picker (datetime-local input)
  - Manuelle Premium-Freischaltung für Accounts
  - Ergänzt bestehende Quick-Actions (Grant Lifetime, Revoke Access)

### 🐛 Behoben

#### Dashboard Activities Display
- **Intelligente Titel-Anzeige** - Letzte Aktivitäten zeigen korrekten Gewinner
  - Zeigt ALLE Matches (nicht nur Main Player)
  - Wenn Main Player gewonnen: "Spiel gewonnen!" 🏆
  - Wenn anderer Spieler gewonnen: "{winnerName} gewonnen" 🏆
  - Kein Gewinner: "Match gespielt" 🎯

#### Audio Checkout Announcement
- **"Game Shot" Ansage nach Checkout** - Fehlende Ankündigung ergänzt
  - Sequentielle Wiedergabe: Score → 400ms Pause → "Game Shot"
  - Async/await für saubere Audio-Abfolge
  - Unterstützt Leg, Set und Match Finishes
  - "Game Shot and the Match" für Match-Abschluss

### 🔧 Geändert

#### Dokumentation
- **CLAUDE.md** - Vollständig aktualisiert mit allen neuen Features
  - User Guide System Dokumentation
  - Training Player Selection Details
  - Database Backup System Anleitung
  - Admin Subscription Management
  - Dashboard Improvements
  - Audio System Enhancements
- **CHANGELOG.md** - Version 0.1.8 mit allen Änderungen

---

## [0.1.7] - 2026-01-17

### ✨ Hinzugefügt

#### Trial-Status Anzeige mit Upgrade-Button
- **UserMenu Dropdown** - Prominenter Trial-Banner für Trial-User
  - Zeigt verbleibende Trial-Tage ("Noch X Tage Premium-Trial")
  - Gradient-Button "Jetzt upgraden" → `/pricing`
  - Crown-Icon für visuelle Hervorhebung
- **Dashboard Banner** - Großer Trial-Info-Banner
  - Uhr-Icon mit Tage-Countdown
  - "Genieße alle Premium-Features während deiner Testphase"
  - Auffälliger Upgrade-Button mit Hover-Animation

#### Trial-Ablauf Verhalten
- **Soft-Lock nach Trial-Ende** - User kann sich einloggen, aber nicht spielen
  - Automatischer Redirect zu `/pricing` wenn Trial abgelaufen
  - Account-Zugang bleibt erhalten
  - Daten werden nicht gelöscht

### 🐛 Behoben

#### SMTP-Konfiguration
- **Email-Versand funktioniert wieder** - `SMTP_PASS` → `SMTP_PASSWORD` in VPS .env
  - Password-Reset Emails werden jetzt korrekt gesendet
  - PM2 mit `--update-env` neugestartet

---

## [0.1.6] - 2026-01-17

### 🐛 Behoben

#### Admin-Status wird bei jedem Login geprüft
- **Google OAuth aktualisiert `is_admin` bei Login** - `martinpaush@gmail.com` erhält automatisch Admin-Rechte
  - Bei existierenden Usern wird Admin-Status bei jedem Login geprüft
  - Bei Account-Linking (Email zu Google) wird Admin-Status aktualisiert
  - User-Daten werden nach Update refreshed

#### Match History zeigt jetzt Verlauf an
- **API `/api/matches` lädt jetzt Spieler-Daten mit** - Frontend benötigt `match.players` Array
  - Match-Players werden mit JOIN aus `match_players` und `players` Tabellen geladen
  - Konvertierung von snake_case zu camelCase für Frontend-Kompatibilität
  - Spielernamen und Avatare werden aus `players` Tabelle geholt
  - Stats wie matchAverage, match180s, legsWon etc. werden korrekt zurückgegeben

---

## [0.1.5] - 2026-01-17

### ✨ Hinzugefügt

#### Match-Persistenz bei Page Refresh
- **localStorage-Speicherung für aktive Matches** - Spiel wird bei Seiten-Refresh wiederhergestellt
  - Aktive Matches werden unter `state-of-the-dart-active-match` gespeichert
  - Korrekter Spielerindex wird aus Throws berechnet
  - Abgeschlossene Matches werden automatisch entfernt

#### Admin Panel nur für Admin
- **Admin-Dashboard exklusiv für `martinpaush@gmail.com`**
  - `is_admin` Flag in Datenbank wird geprüft
  - Neues Theme passend zur restlichen App (gradient-mesh, glass-cards)
  - Deutsche Übersetzungen
  - Lucide Icons statt Emojis für Actions
  - Avatar-Support für Google-Profile-Bilder

### 🐛 Behoben

#### Dashboard Datumsanzeige
- **"undefined - -" in letzten Aktivitäten** - API gibt snake_case Felder zurück
  - `game_type` und `completed_at` werden jetzt korrekt ausgelesen
  - Fallback auf camelCase für Kompatibilität

#### Admin Panel Avatar
- **Google-Avatar URL wurde als Text angezeigt**
  - URLs werden jetzt als `<img>` gerendert
  - Fallback auf Initialen bei Ladefehler

## [0.1.4] - 2026-01-17

### ✨ Hinzugefügt

#### Zentrale Datums-Utility
- **`src/utils/dateUtils.ts`** - Einheitliche Datumsverarbeitung in der gesamten App
  - `toDate()` - Konvertiert Unix-Timestamps, ISO-Strings oder Date-Objekte
  - `toDateOrNow()` - Fallback auf aktuelles Datum wenn ungültig
  - `formatDate()` - Deutsche Locale-Formatierung (de-DE)
  - `formatDateTime()` - Datum mit Uhrzeit
  - `formatDateShort()` - Kurzformat für Charts (DD.MM.)
  - `getTimestampForSort()` - Sichere Sortierung nach Datum

### 🐛 Behoben

#### Datumsanzeige global repariert
- **Inkonsistente Datumskonvertierung** - Backend speichert Unix-Timestamps, Frontend erwartet Date-Objekte
  - Alle Komponenten nutzen jetzt die zentrale `dateUtils.ts`
  - Robuste Konvertierung egal ob Timestamp (Zahl), ISO-String oder Date-Objekt
  - Betroffene Dateien:
    - `GameContext.tsx` - `reviveMatchDates()` komplett überarbeitet
    - `TenantContext.tsx` - `reviveTenantDates()` mit robuster Konvertierung
    - `MatchHistory.tsx` - Sortierung und Anzeige
    - `StatsOverview.tsx` - Charts und monatliche Statistiken
    - `TrainingStats.tsx` - Session-Daten und Charts
    - `PlayerProfile.tsx` - Personal Bests und Karriere-Timeline
    - `Dashboard.tsx` - Letzte Aktivitäten
    - `AchievementsScreen.tsx` - Freischaltdatum
    - `TenantSelector.tsx` - Letzte Aktivität
    - `exportImport.ts` - CSV, Excel und PDF Export

## [0.1.3] - 2026-01-17

### ✨ Hinzugefügt

#### Stats Tab Persistence
- **URL-basierte Tab-Navigation** - Stats-Tab bleibt bei Refresh erhalten
  - URL enthält jetzt Tab-Parameter: `/stats?tab=history`
  - Browser-Navigation (Zurück/Vorwärts) funktioniert mit Tabs
  - Direktlinks zu spezifischen Tabs möglich

### 🐛 Behoben

#### Stats-Verlauf weißer Bildschirm
- **MatchHistory Null-Safety** - Robuste Fehlerbehandlung für fehlende Match-Daten
  - `match.players` Array wird jetzt sicher gehandhabt
  - Opponent kann optional sein (für unvollständige Daten)
  - Alle numerischen Werte mit Fallback-Werten abgesichert
  - `prepareRoundData` gibt leeres Array zurück bei fehlenden Daten

#### Leaderboard Avatar-URLs
- **Google OAuth Avatars** werden jetzt als Bilder angezeigt statt als URL-Text
  - URLs die mit `http` beginnen werden als `<img>` gerendert
  - Emoji-Avatare bleiben als Text

#### Backend TypeScript Fixes
- **Middleware Typen** - Express-kompatible Middleware-Signaturen
  - `authenticateToken`, `authenticateTenant`, `optionalAuth` nutzen jetzt `Request` mit Cast
  - Behebt TypeScript-Kompilierungsfehler

## [0.1.2] - 2026-01-17

### ✨ Hinzugefügt

#### Leg-Gewonnen Animation
- **Fullscreen Overlay** wenn ein Spieler ein Leg gewinnt
  - Großer Avatar des Gewinners mit Bounce-Animation
  - "LEG X" in goldener Schrift mit Glow-Effekt
  - Fortschritts-Punkte (z.B. 2/3 Legs)
  - "Nächstes Leg startet..." Indikator
  - 3 Sekunden Anzeigedauer

### 🐛 Behoben

#### Code-Analyse & Bugfixes
- **Leg-Number Off-by-One** - Animation zeigte falsche Leg-Nummer (LEG 2 statt LEG 1)
- **SpinnerWheel Division by Zero** - Validierung hinzugefügt für leere Spielerliste
- **SpinnerWheel Race Condition** - Spieler werden bei Spin-Start gespeichert, verhindert Fehler wenn Spieler während Spin geändert werden
- **Match Create Race Condition** - Verhindert doppelte Match-Erstellung durch parallele API-Calls
- **Animation Cleanup** - Timeout wird bei Component-Unmount korrekt aufgeräumt

## [0.1.1] - 2026-01-16

### ✨ Hinzugefügt

#### Spinner-Rad für Startspieler-Ermittlung
- **Glücksrad** vor jedem Match zur zufälligen Auswahl des Startspielers
  - Animiertes Rad mit allen Spielern und Avataren
  - Spannende Drehanimation mit Audio-Feedback
  - Audio-Ansagen: "Time to spin the wheel", "Who gets lucky today", etc.
  - Gewinner wird visuell angezeigt und startet das Match

### 🐛 Behoben

#### Navigation "Zurück zum Menü"
- **Backend Player-Update Fix** - NOT NULL Constraint Fehler behoben wenn nur Stats aktualisiert werden
- **Backend Match-Update Fix** - `leg_number` wird jetzt automatisch aus dem Index generiert
- **Frontend Navigation Fix** - "Zurück zum Menü" funktioniert jetzt zuverlässig aus allen Screens
  - Setup-Screen: Direkter Redirect zum Hauptmenü
  - Laufendes Spiel: Pausieren und zum Menü navigieren
  - Pausiertes Spiel: Automatischer Redirect zum Setup

#### Avatar-Anzeige in Account-Einstellungen
- **Google OAuth Avatars** werden jetzt als Bild angezeigt statt als URL-Text
- Avatar-Picker wird für URL-Avatars deaktiviert (nicht änderbar)

#### Fehlerbehandlung verbessert
- Stats-Updates blockieren nicht mehr die UI bei Fehlern
- Match-Speicherung mit robuster Create/Update Logik

## [0.1.0] - 2026-01-16

### ✨ Hinzugefügt

#### Multi-Format Export System
- **CSV Export** - Text-basiertes Format für Excel/Google Sheets
  - Alle Match-Details in komma-separiertem Format
  - Kompatibel mit allen Tabellenkalkulations-Programmen
- **Excel Export (.xlsx)** - Native Excel-Dateien
  - Match History Sheet mit allen Details
  - Summary Sheet mit aggregierten Statistiken (Wins, Losses, Win Rate, Average, Total 180s)
  - Automatische Spaltenbreiten-Anpassung
  - Professionelles Layout
- **PDF Export** - Professionelle Reports
  - Header mit Player-Info und Export-Datum
  - Formatierte Tabellen mit allen Match-Daten
  - Automatische Paginierung mit Seitenzahlen
  - "State of the Dart" Branding im Footer
- **Modernes Export-Dropdown** - UI-Verbesserungen
  - Dropdown-Menü statt einzelnem Button
  - Spezifische Icons für jedes Format (FileText, FileSpreadsheet)
  - Click-Outside zum Schließen
  - Smooth Hover-Effekte

#### Database-First Architecture
- **Vollständige Migration** von localStorage zu SQLite-Datenbank
  - Alle Matches werden direkt aus der API geladen (`api.matches.getAll()`)
  - Training Sessions aus API (`api.training.getAll()`)
  - Settings aus API (`api.settings.get()`)
  - Achievements aus API (`api.achievements.getByPlayer()`)
- **Batch-Endpoints** für bessere Performance
  - `/api/players/heatmaps/batch` - Lädt alle Heatmaps in einem Request
  - Reduziert API-Calls von N auf 1
- **Konsistente Datenquelle** - Alle Komponenten nutzen jetzt die Datenbank als Single Source of Truth
  - StatsOverview: Matches aus API
  - Dashboard: Matches aus API
  - TrainingStats: Sessions aus API
  - TrainingScreen: Speichert Sessions via API

#### Dummy-Player: King Lui
- **Elite-Spieler** mit extremem Wurfbild
  - Name: King Lui (KL)
  - 38 Spiele (32 Wins, 84% Winrate)
  - Average: 85.7 (Best: 92.5)
  - 48x 180s
  - Checkout %: 72.3%
  - Highest Checkout: nur 14 (D7!)
- **Extremes Wurfbild** - NUR zwei Felder!
  - T20: 440 Darts (80%) - Hauptfeld
  - D7: 110 Darts (20%) - Checkout-Feld
  - Andere: 0 Darts (0%) - NICHTS!
- **Einzigartige Heatmap** - Nur zwei massive Hot Spots
  - T20: Extreme RED HOT ZONE (oben)
  - D7: HOT ZONE (unten rechts)
  - Rest: EISKALT (0%)

### 🐛 Behoben

#### Null-Safety Fixes
- **StatsOverview.tsx** - Umfassende Null-Prüfungen
  - `match.players` kann jetzt `undefined` sein
  - Fallback auf `match.winner` wenn players fehlt
  - Null-Prüfungen für `match.legs` und `match.startedAt`
- **exportImport.ts** - Sichere Export-Funktionen
  - CSV Export: Null-Prüfungen für `match.players`
  - Excel Export: Null-Prüfungen in allen reduce-Funktionen
  - PDF Export: Null-Prüfungen für Match-Daten
  - `calculateImprovement`: Robuste Berechnungen auch bei unvollständigen Daten
- **Alle Array-Zugriffe** mit `|| []` abgesichert
- **Optional Chaining** (`?.`) für nested properties
- **Fallback-Werte** für fehlende Daten

#### Browser Caching
- **Dynamische Module** - Verbesserte Cache-Handling
  - Fresh Builds für neue Chunk-Hashes
  - Service Worker Updates
  - Nginx Cache-Headers optimiert

#### Heatmap Loading
- **Debug-Logs** hinzugefügt für Troubleshooting
  - Console-Logs für Heatmap-Loading
  - Player-spezifische Logs
  - Batch-Endpoint Logs

### 🔧 Geändert

#### API-Integration
- **Alle Komponenten** nutzen jetzt API-Endpoints statt localStorage
  - StatsOverview: `api.matches.getAll()`
  - Dashboard: `api.matches.getAll()`
  - TrainingStats: `api.training.getAll()`
  - TrainingScreen: `api.training.create()`
- **Error Handling** verbessert in allen API-Calls
- **Loading States** für bessere UX

#### Code-Qualität
- **TypeScript** - Erweiterte Typen für bessere Typsicherheit
- **Error Boundaries** - Verbesserte Fehlerbehandlung
- **Console Logs** - Debug-Logs für Entwicklung

### 📚 Dokumentation

- **README.md** aktualisiert mit neuen Features
- **CHANGELOG.md** erstellt für detaillierte Versionshistorie
- **ARCHITECTURE.md** dokumentiert Database-First Policy
- **DATABASE_FIRST_MIGRATION.md** dokumentiert Migrations-Status

### 🔄 Dependencies

- **xlsx** (^0.18.5) - Excel-Generierung
- **jspdf** (^2.5.1) - PDF-Generierung
- **jspdf-autotable** (^3.8.2) - PDF-Tabellen

---

## [0.0.5] - 2026-01-15

### ✨ Hinzugefügt
- L.A. Style Heatmap mit Smooth Blur-Effekten
- Professionelles Dartboard-Design in Heatmap
- Top 5 Hotspots mit Progress-Bars
- Accuracy Stats (Miss Rate, Triple Rate, Double Rate)

---

[0.1.0]: https://github.com/pepperonas/state-of-the-dart/releases/tag/v0.1.0
[0.0.5]: https://github.com/pepperonas/state-of-the-dart/releases/tag/v0.0.5
