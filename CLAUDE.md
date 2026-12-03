# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

State of the Dart is a professional dart scoring PWA with multi-user support. It consists of:
- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS (root directory)
- **Backend**: Express + TypeScript + SQLite via better-sqlite3 (`server/` directory)

## Common Commands

### Frontend (root directory)
```bash
npm run dev          # Start dev server (localhost:5173)
npm run build        # Build for production (tsc + vite build)
npm run lint         # ESLint
npm run test:run     # Run tests once
npm test             # Vitest in watch mode
npm test -- src/tests/utils/scoring.test.ts  # Single test file
npm run test:e2e     # Playwright E2E (auto-starts vite preview on :4173)
npm run test:e2e:ui  # Playwright UI mode for debugging
ANALYZE=true npm run build  # Build + emit dist/bundle-stats.html
```

### Backend (server/ directory)
```bash
cd server
npm run dev               # Start with nodemon (localhost:3001 by default; production PM2 sets 3002)
npm run build             # Compile TypeScript
npm start                 # Run compiled server
npm run create:admin      # Create admin account
npm run seed:demo         # Generate demo data
npx ts-node --transpile-only scripts/seed-test-user.ts  # E2E seed (needs DATABASE_PATH env)
```

### Deployment
```bash
bash scripts/deploy.sh  # Full deploy: build frontend + backend, scp to VPS, PM2 restart
```

### Bundle analysis
```bash
ANALYZE=true npm run build   # Emits dist/bundle-stats.html (rollup-plugin-visualizer)
```

## Architecture

### Database-First Policy
**Critical**: All persistent data MUST be stored in SQLite via API. localStorage is only a cache.
- Write operations MUST go through API (never localStorage-only)
- Read operations: API first, fallback to localStorage cache when offline
- New features that store data MUST have: DB table + API endpoint + frontend API call

**Data storage map:**
| Data | Primary Source | localStorage Cache |
|------|---------------|-------------------|
| Players, Matches, Training | DB via API | TenantStorage (sync.ts) |
| Achievements (unlocks + progress) | DB via API | TenantStorage + pending sync queue |
| Personal Bests | DB via API | TenantStorage |
| Settings | DB via API | TenantStorage |
| Auth Token (JWT) | localStorage only | N/A (correct) |
| UI state (selected tab, filters) | localStorage only | N/A (correct) |
| Active match (in-progress X01) | localStorage only | N/A (temporary) |
| ATC / Shanghai / Cricket state | localStorage only (gameStorage.ts) | N/A (48h expiry) |
| Debug Flags | DB via API (admin only) | N/A |
| Tournaments | DB via API (`/api/tournaments`, since 0.16.0; `services/tournamentStore.ts`) — bracket logic + (de)serialisation in `utils/tournament.ts` | none (list is fetched) |

### Frontend State Management
React Context API with provider hierarchy in `App.tsx`:
```
AuthProvider → TenantProvider → SettingsProvider → PlayerProvider → AchievementProvider → GameProvider
```

Key contexts in `src/context/`:
- `AuthContext` - JWT auth, Google OAuth, subscription status
- `TenantContext` - Multi-tenant data isolation (profiles)
- `GameContext` - Match state, scoring logic, undo/redo, pause/resume
- `PlayerContext` - Player CRUD, stats aggregation
- `SettingsContext` - App settings, audio, theme preferences
- `AchievementContext` - Achievement tracking and notifications

Code splitting: Heavy components lazy-loaded via `React.lazy()` in `App.tsx`.

### Backend API Routes
Express routes in `server/src/routes/`, registered in `server/src/index.ts`:
- `/api/auth` - Login, register, email verification, Google OAuth, main player
- `/api/tenants` - Profile management
- `/api/players` - Player CRUD, stats, heatmaps, personal bests
- `/api/matches` - Match history, resume (supports comma-separated status filter)
- `/api/training` - Training session storage
- `/api/achievements` - Achievement sync
- `/api/payment` - Stripe integration
- `/api/admin` - User management, analytics (admin only)
- `/api/bug-reports` - Bug report tracking
- `/api/debug-flags` - Debug flag system (admin only: CRUD + status/notes)
- `/api/contact` - Contact form (rate-limited: 3/hour/IP)
- `/api/leaderboard` - Leaderboard data
- `/api/settings` - User settings persistence

**API Response Format**: Backend converts snake_case DB fields to camelCase (`startedAt`, `gameType`, etc.). Frontend always expects camelCase.

### Key Business Logic
- Scoring: `src/utils/scoring.ts` (calculateThrowScore, isBust, calculateAverage)
- Checkout suggestions: `src/data/checkoutTable.ts`
- Bot AI: `src/utils/botLogic.ts` (10 difficulty levels)
- Audio: `src/utils/audio.ts` (dart caller, 400+ sound files). **Gotcha**: `announceCheckout(legOrSetNumber, finishType)` expects the **match-scoped leg/set sequence** (1, 2, 3 …), **not** the checkout score — `gameshot/legs/{N}.mp3` says "and the Nth leg". For `'match'` the number is ignored; only `texts/gameshotandthematch.mp3` plays. `announceBust(thrownScore?)` plays the thrown score first (`caller/{N}.mp3`) and then `caller/0.mp3` ("No score").
- Board: `components/dartboard/BoardFace.tsx` (0.51.0) is the one board drawing — landing demo and the input `Dartboard` both use it (centre (0,0), double wire at 100, surround 124; `bed(segment, multiplier, zone)` overrides fill/class/click per bed). Don't draw a second board. `hoverGlow` (0.52.0, input board): pointer events set the hot bed (touch ignored), and ONE layer above all beds draws an white hairline on a dark keyline (`.sotd-bed-keyline`, reads on cream and black, 0.55.0) + blurred white halo per bed; while lit, halo and wash breathe on one symmetric curve (`sotd-bed-pulse`, 0.9 s alternate, `cubic-bezier(0.37,0,0.63,1)`, off under reduced motion) (0.53.0) (`.sotd-bed-glow.is-on`, number `.sotd-bed-number.is-on`) — per-bed glows would be painted over by the next bed. Fade-in on `.is-on` (effects-fast), fade-out on the base rule (700 ms accelerate).
- Heatmaps: `src/utils/heatmap.ts` (data) + `src/utils/boardGeometry.ts` (WDF ring radii, bed paths) + `components/dartboard/DartboardHeatmap.tsx`. ⚠️ **No throw coordinates exist** — a `Dart` is a bed, not a point. The heatmap colours whole beds (`--m3-heat-1…6` ramp, square-root `heatLevel`); never reintroduce a scatter cloud. Keys arrive as `20-3` (stored, match history) and `3x20` (old live), bulls as 25/50 — always go through `normalizeHeatmapKey`/`aggregateBeds` (bulls once landed on the 6). Totals include misses in every source. The SVG is `role="img"`; the bed list is the keyboard path.
- Export: `src/utils/exportImport.ts` (CSV, XLSX, PDF, JSON). `exportMatchHistoryExcel` and `exportMatchHistoryPDF` are **async** — they `await import('xlsx')` / `import('jspdf')` internally so the libs only download on user action
- Screenshots: `src/utils/screenshot.ts` (html2canvas dynamically imported on first call; excludes z-50+ modals)
- Celebration: `src/utils/celebration.ts` (lazy-import wrapper around `canvas-confetti`; call `celebrate({ … })` — module fetches on first call, cached thereafter)
- Match reconstruction: `src/utils/matchReconstruction.ts` (rebuilds Match from API)
- Match naming: `src/utils/matchNames.ts` (deterministic names from UUID)
- Logger: `src/utils/logger.ts` (production: errors only; dev: all levels)
- Log buffer: `src/utils/logBuffer.ts` (in-memory ring buffer, 1000 entries, always active)
- Debug export: `src/utils/debugExport.ts` (formats debug flags as structured text for AI analysis)

### Material 3 Expressive Design System
The entire app is themed with a **Material 3 Expressive** token layer. **Use it for all new UI** — do not reintroduce `glass-card`, raw `bg-dark-*`/`text-white`/`text-dark-*`, or ad-hoc gradient buttons.
- **Tokens**: `src/styles/m3.css` is the single source of truth — full M3 color roles (since 0.46.0 the klatsch.celox.io palette: primary = raspberry, warm rosé surfaces, **tertiary** = gold accent / error / success + the surface-container ramp + on-colors + outline), shape scale, 5-level elevation (0.56.0: layered ambient/key shadows + top-edge specular highlights, AAA HUD utilities `.sotd-hero-cta`/`.sotd-hud-tile`/`.sotd-checkout-banner`/`.sotd-nav-bar`/`.sotd-nav-rail`/`.sotd-icon-badge`), motion springs/easing (0.56.0: primitives morph on `--m3-spring-spatial-fast`), state-layer opacities, and the M3 type scale. Dark (default `:root`/`.modern`) + light (`.modern-light`) schemes, applied via `ThemeManager` (class on `<html>`/`<body>`). Imported in `main.tsx` **after** `index.css` so component rules win specificity ties against legacy `.modern-light` overrides.
- **Tailwind utilities** (token-backed, theme-aware): colors `bg-surface[-container[-low|-high|-highest]]`, `text-on-surface`, `text-on-surface-variant`, `bg-{primary|secondary|tertiary|success|error}-container` + `text-on-$-container`, bare roles `bg-primary`/`text-primary`/`bg-success`/`bg-tertiary`/`bg-error` (DEFAULTs added to legacy scales), `border-outline[-variant]`; radius `rounded-m3-{xs|sm|md|lg|xl|2xl|full}`; elevation `shadow-m3-{1..5}`. Type scale = **plain CSS classes** (`m3-display-*`, `m3-headline-*`, `m3-title-*`, `m3-body-*`, `m3-label-*`) — these are NOT Tailwind utilities, so `md:m3-...` responsive prefixes do NOT work.
- **Motion**: `src/utils/motion.ts` exports M3-Expressive spring configs for framer-motion (`springSpatial*` with overshoot, `springStandard*`, `effects*` no-overshoot) + presets (`enterRise`, `enterPop`, `enterDrop`, `staggerChild(i)`, `pressable`, `dialogMotion`). The app is wrapped in `<MotionConfig reducedMotion="user">` (`App.tsx`), so **every** framer animation honours `prefers-reduced-motion` automatically — no per-component guard needed. For long lists, cap the stagger delay: `staggerChild(Math.min(index, 10))`. For gesture feedback prefer `whileTap`/`whileHover` with their own transition (don't let a delayed entrance `transition` leak into the gesture).
- **State layer**: interactive primitives carry `.m3-state-layer` (a `::before` hover/press overlay tinted with `currentColor`). The `:where(.m3-state-layer) > *` rule lifts content above the overlay at **zero specificity**, so a child's own Tailwind position utility (e.g. `absolute` on a corner badge) still wins — don't fight it.

### M3 rules that are tested (0.13.0)
- `src/tests/consistency/pageConsistency.test.ts` (components **and App.tsx**) forbids: numbered error colours, `dark:` variants, `text-white`, `font-black/extrabold`, responsive prefixes on `m3-*` type classes, numbered legacy role colours (`primary-500` …), raw Tailwind palette outside an allowlist (heatmap legends, theme previews, leg-win gold), and `alert(`/`confirm(`.
- `e2e/contrast.spec.ts` measures every text node on eleven screens in both themes (canvas-rasterised colours, background composed over ancestors, opacity folded in, reduced motion, players created first). ⚠️ Its first version was blind twice over — staggered entrances left cards at opacity 0 and screens without players rendered empty states; only a deliberate regression caught that. **Never dim text with `opacity`** — it multiplies into the colour; dim the surface or use a lower-emphasis token.
- Colours on data-coloured chips: `readableTextOn(hex)` (`utils/color.ts`) picks black/white by luminance.
- Charts: `useChartTheme()` (`utils/chartTheme.ts`) — never literal greys or a hard-coded tooltip.
- Ranks: `--m3-medal-gold/silver/bronze` (per theme).

### Type (0.46.0, after klatsch.celox.io)
- Self-hosted in `public/fonts`, declared in `src/styles/fonts.css` (`--sotd-font-text` Roboto Flex, `--sotd-font-display` Bangers). No Google Fonts — `fonts.test.ts` fails on a link to them.
- Bangers: `m3-display-*`, `m3-headline-large/medium` (page titles), `.sotd-numeral` (scores), rank stamp/badge, the start wheel. One weight, `font-synthesis: none` — `m3-emphasized`/`font-bold` do nothing on it. Everything else is Roboto Flex.
- Bangers leans right: every Bangers class carries `padding-inline-end: 0.12em` + `margin-inline-end: -0.12em`, otherwise `truncate`/`overflow-hidden` cuts the last glyph ("DART" → "DAR1", 0.46.1). Page titles: `h1` clamp(2.25–3rem), `h2` clamp(1.875–2.375rem).
- The footer comes from App (`OutsideGames`); a page must not render its own (`landingFacts.test.ts`).
- ⚠️ `.sotd-numeral`'s `display: inline-block` sits in `:where()`. With normal specificity it beat Tailwind's `block` on the hero number and the line box grew the hero card by 28 px — eight players no longer fit on a phone. Likewise keep the rank stamp's `line-height: 0.78`; 0.82 cost 3 px and broke the same test.

### Shared UI Components (`src/components/common/`)
M3 primitive library (barrel `src/components/common/index.ts`). **Prefer these over ad-hoc styled elements.** Each carries an M3 state layer (`.m3-state-layer`) and token colors.
- `Button` — `variant`: `filled|tonal|accent|elevated|outlined|text|danger|success`; `size`: `sm|md|lg`; `fullWidth`, `icon`, `loading`. Pill-shaped, morphs corner on press.
- `IconButton` — `variant`: `standard|filled|tonal|outlined`; requires `label` (a11y). Children = the lucide icon.
- `Fab` — extended/regular/small FAB (`icon`, `label?` or `ariaLabel`, `color`: tertiary|primary|secondary, `size`: sm|md|lg). The floating bug/debug buttons are small FABs.
- `Menu` — WAI-ARIA menu button (`label`, `items: {id,label,icon,onSelect,disabled,tone}`, `header`, `triggerClassName`/`triggerLabel`). Arrows/Home/End, Enter/Space, Escape returns focus, Tab leaves. Used by the account menu and the stats export.
- `Card` — `variant`: `filled|elevated|outlined`; `interactive` for hover/press. **A Card with `onClick` becomes a control** (`role="button"`, tab stop, Enter/Space; `selected` → `aria-pressed`). ⚠️ The clickables guard scans lowercase tags only — components must carry their own semantics like this.
- `TextField` — outlined field with `label`, leading `icon`, `error`.
- `Switch` — M3 switch (`checked`, `onChange`), thumb grows when on.
- `Select` — **the app's only dropdown.** Generic in the value type: `<Select<number> value={10} onChange={n => …} options={[{value, label, icon?, text?, disabled?}]} />`. `size`: `sm|md|lg`, `inline` to size to content, `placeholder` for "no selection". Native `<select>` is **banned** (a consistency test fails the build) — its popup is drawn by the OS, so it ignored every token, could not be themed light/dark and could not hold an icon. The menu is **portalled to `<body>` at z-60** so it escapes `overflow-x-auto` tables and dialog stacking contexts, and it re-measures on scroll/resize. Keyboard = APG combobox: arrows/Home/End move, Enter/Space commit, Escape discards, Tab leaves without committing, typing jumps by prefix.
- `Chip` — filter/assist chip (`selected`, `icon`). Rows of chips: `ChipRow` (`label` for the group).
- `Dialog` — scrim + spring-animated container (`open`, `onClose`, `title`, `actions`, `widthClassName`, `hideClose`, `persistent`, `ariaLabel`). Real modal behaviour: initial focus, Tab trap, Escape, focus returns to the opener, labelled by its title. Use it for every overlay.
- `useFeedback()` (`feedbackContext.ts`, provider in App) — `notify(msg)` snackbar and `await confirm({ title, danger })`. `alert`/`confirm` are banned by test.
- `Snackbar`, `SegmentedButton` (N options, radio group), `LoadingIndicator` (M3 Expressive morphing shape; one for the whole app), `ErrorState` (retry), `TextArea`.
- `AnimatedNumber` — spring number transition (overdamped → no overshoot/jitter), reduced-motion aware; "tallies" to its new value. Used for in-game scores (`PlayerScore`, `ScoreInput`) and Dashboard KPIs (counts up as async data loads).
- `ErrorBoundary` — top-level React error boundary. Wraps `<App>` in `main.tsx` so a render-time throw (bad `JSON.parse` in match reconstruction, failed lazy chunk, etc.) shows an M3 recovery screen (reload / back-to-menu) instead of white-screening the PWA. The `window.error`/`unhandledrejection` handlers in `App.tsx` only log — they do NOT catch render errors, so don't remove the boundary.
- `BackButton.tsx` — canonical back button. **Always use this** for screen-level back navigation. An M3 **tonal** button with a leading `<ArrowLeft>`. In **block mode (default)** it wraps itself in a `mb-6` block so the gap to the page heading is uniform across all screens; pass **`inline`** when it sits in a flex header row / form (opts out of the wrapper — the row/form controls spacing). Override text via `label`.

### Many players (0.45.0)
- `components/game/spotlightLayout.ts`: `rowDensity(count, size)` — `regular` up to 4, from `DENSE_FROM` (5) `dense`, or `tile` when the hero is `compact` (phones; tablets in portrait also get the compact hero from 5 players). Tiles sit two a line, drop the remove button (the hero keeps it) and show legs or "Nächster". `nextPlayerId` marks the row after the REAL current player (`data-next`). GameScreen: `rowColumns` 2 from 5 players except in the narrow `large` three-pane layout.
- Phones scroll the input dock into view on every turn change (effect on `currentPlayerIndex`); the dock is no longer sticky — it would cover the hero with many players.
- ⚠️ The game screen root is `overflow-x-clip`, not `hidden`: `hidden` makes it a scroll container and every `sticky` inside silently stopped working.
- ⚠️ The legacy `:where(.modern-light) :where(button)` gives every bare button a 1 px border; `.sotd-key`/`.sotd-input-action` reset it (the light theme was 10 px taller and pushed the top row off a phone). Give new bare buttons in the input one of those classes or an explicit border.
- Setup tiles carry `ThrowOrderBadge` (selection order = seat order; the wheel only rotates). Wheel: from 5 players a two-column grid, visible label = name, `aria-label` keeps "X beginnt".
- Pinned by `src/tests/components/eightPlayers.test.tsx` and `e2e/eight-players.spec.ts` (390×844 all cards + dock on screen; 1024/1440/1920 all cards on screen).

### In-game motion timing (0.44.0)
- Slower and more present on purpose (user request): `HOLD_MS` 1000, `HANDOVER` 40/0.74 (~1.2 s), `GAME_TALLY` 55/1 for the remaining score (`AnimatedNumber tally=`), `LETTER_STAGGER_S` 0.065, `FLAMES_AFTER_MS` 1700, turn ring 1.8 s two beats from 1.1 s, `HERO_MOMENT_MS` 2800, `LEG_WON_MS` 3200. Pinned by `src/tests/motion/presence.test.ts`. Only the DISPLAY waits — the game state still moves on in the same tick.

### Consistency rules (0.43.0)
- **Green is an outcome, not "go".** The main action is `variant="filled"`; `success` only on the ATC Hit key and a copy button that has copied (allowlist in `pageConsistency.test.ts`, also catches `'success'` inside a variant expression).
- **Game setups render through `PageShell`** (title, icon, `width="md"`); the in-game screens keep their own frame. Standalone setups share `SetupPlayerPicker`; option choices use the shared `SegmentedButton`.
- **No raw Tailwind text sizes** (`text-sm`, `sm:text-2xl` …) — m3 type classes only. A size that must change per breakpoint gets a named class in `m3.css` (`sotd-hero-value`, `sotd-strip-score`). A bold on a light step (display/body) is `m3-emphasized`; m3 classes win over `font-bold` anyway.
- **Shadows only `shadow-m3-*`** (exception: the wheel pointer's drop shadow).
- **Filter chips go in `ChipRow`** (one scrolling row, chips `flex-shrink: 0; white-space: nowrap`).
- Training tiles use the practice tone (`secondary-container`) only.
- `useOptionalAuth()` lives in `context/authContextValue.ts` (with the context object) so `AuthContext.tsx` exports only the provider + `useAuth` (fast-refresh lint).

### Heatmap focus and visit sheet (0.42.0)
- Live heatmap player = `heatmapPlayer(pick, turnId, activeId)` (`utils/heatmapFocus.ts`); `turnId` = visits booked in the match, so a chip pick (`heatmap-player`, `aria-pressed`) lasts until the turn passes or an undo.
- Visit history = `VisitSheet` (`visit-sheet`, cells `history-edit` with `data-typed`, beds `sheet-darts` only for exact darts). Rounds are the n-th visit of each player in a leg.
- E2E: after clicking a chip, blur before typing — Enter on a focused button is the button's, not the game's.

### App icon (0.41.0)
- Generated: `node tools/app-icon/gen.mjs && node tools/app-icon/render.mjs [--preview out.png]` → `public/{icon,icon-maskable,apple-touch-icon,favicon}.svg`, the PNGs, `favicon.ico`, and copies into `website/public`. Never edit the outputs by hand — `appIcon.test.ts` compares the SVGs with the generator.
- Render with Chromium (render.mjs), not ImageMagick. Manifest: `any` and `maskable` are separate files; touch + maskable icons are square edge to edge.

### Fixes (0.40.0)
- Correction label is always `correction.save` ("Übernehmen"), long form as `title`; `confirm-visit` testid on the confirm button.
- Radar axes come from `radarValues()` (`utils/performanceRadar.ts`), clamped 0–100, average full mark 100.

### Lists (0.39.0)
- Achievement card: tier = badge shape + `getTierColor` fill when unlocked (`achievement-badge`), `achievement-meta` = tier word + one outlined rarity chip (`achievements.rarity_*`). No scope chip on cards; scope is a `Select` in `achievement-filters`, "unlocked only" a `Switch`.
- Leaderboard row (`leaderboard-row`): `bg-surface-container`, medal colour only as `medal-stripe` + place number (sr-only "Platz N"); no borders.
- Player row (`player-actions`): statistics + rename as IconButtons, `Menu` (⋮) for main profile / delete. The name opens the profile.

### Home and statistics (0.38.0)
- Home tiles take a lucide component or a glyph name (`icon: 'cricket'`); game modes use the app's own glyphs. Tones by kind: play `primary`, practice `secondary`, review `tertiary`, admin `error`. The last tile of a section gets `lastTileSpan(count)` (`utils/tileSpan.ts`) — pinned by `page-frame.spec.ts`.
- Statistics overview: `HeroStat` ×3 (`stats-hero`, sub line always reserved) + `DetailStat` ×8 (`stats-details`; 0 → quiet, null → —). `WinRing` replaces the pie. Never dim a label with `opacity`.

### Game input (0.37.0)
- Player rows: the leg rank is `RankStamp size="badge"` on the avatar (`.sotd-rank-badge`), never beside the remaining score. The hero card keeps the poster (number left, stamp right).
- Under the input exactly one filled button (`input-actions`): confirm. Undo/redo are `secondary-container`, remove-dart/clear neutral. Numpad bottom row = backspace (`numpad-back`: digit, then last dart — never a confirmed visit) + `0` (2 columns); no check key. Confirm takes a typed total (`commitsTyped`) and sets an edited dart (`setsDart`). The "remove dart" button only shows when the numpad is not open.
- Keyboard keys live in `ShortcutsDialog`; `openShortcuts()` (`utils/shortcuts.ts`) opens it from the game screen.

### Page frame (0.36.0)
- Every screen behind the navigation renders through `PageShell` (games, auth, landing, payment, MainMenu, TenantSelector and TrainingScreen draw their own frame — allowlist in `pageConsistency.test.ts`). Pass `title`, `subtitle`, `actions`, `onBack`/`backLabel`; never a hand-made `<BackButton>` or a second `<h1>` inside it. A page whose own card carries the h1 (player profile, online room) passes no `title`.
- The frame is always `max-w-6xl` (`xl` → 7xl); `width` only narrows the body, which starts flush under the title. The header is a grid: the title line is row 1, the subtitle row 2 — so a subtitle never moves the title. `e2e/page-frame.spec.ts` asserts the title top and frame x match on nine pages at 390 and 1440 px.
- Navigation destinations (`/stats`, `/achievements`, `/players`) pass `back={false}`.
- ⚠️ **No `max-sm:`/`max-md:` …** — the raw `phoneland` screen makes Tailwind drop every `max-*` variant silently. Write mobile-first (`hidden sm:inline`, `sr-only sm:not-sr-only`). Guarded by test.
- Selections that default to "the first player" must be DERIVED (`players.some(...) ? picked : players[0]?.id`), not `useState(players[0]?.id)` — the list is empty on the first render.

### Shapes, landscape, motion (0.18.0)
- `utils/shapes.ts`: M3 Expressive shapes as `clip-path: polygon(...)` — computed polar curves (like the icons), every radius ≤ 50 %. Achievement badges: `TIER_SHAPE` (bronze circle → silver cookie → gold sunny → platinum clover → diamond gem). ⚠️ The badge fill must differ from the card surface, or the shape is invisible (locked cards are `filled`; the badge uses an on-surface tint).
- `phoneland` Tailwind screen = `(orientation: landscape) and (max-height: 500px)`. ScoreInput becomes a two-column grid (numpad `col-start-2 row-span-6`, the rest `col-start-1`). Pinned by the phone-landscape case in `e2e/layout.spec.ts`.
- `transition-all` is banned (consistency test); plain `transition` uses `--m3-duration-short` / `--m3-easing-standard` (tailwind `transitionDuration/TimingFunction.DEFAULT`).
- No elevated card inside an elevated card (`scanNestedElevation`, also raw `m3-card m3-elevated` divs) — nest `filled`/`outlined`.

### Custom Icon Set (`src/components/icons/`)
**The app renders no emoji.** `<Icon name="trophy" size={24} />` draws one of ~69 hand-built Material 3 Expressive glyphs.

Why: an emoji is a *font*, not artwork. The same glyph is Apple's glossy 3-D on a phone, Google's flat shapes on a tablet and a monochrome outline on Windows; it ignores `currentColor`, so it never followed the light/dark theme; and it cannot be aligned to a 24px grid. Before this, the interface used ~250 distinct emoji across its chrome, its 463 achievements and a ~1900-entry avatar palette.

- **`paths.ts`** — the glyphs. ⚠️ **The geometry is COMPUTED by `tools/gen-icons.py`, never typed.** Circles are actually round, polygons are trigonometric, corner radii are consistent. To change a glyph, change the generator and re-run it.
- **`emojiMap.ts`** — `iconForEmoji()` maps every emoji that ever appeared onto the closest glyph. It **never returns undefined**: unmapped input falls through Unicode-block heuristics to `target`. That guarantee is what let call sites drop their emoji entirely instead of keeping one as a fallback. It also **passes icon names straight through**, so data files can hold either form.
- **Data files hold icon NAMES** (`achievements.ts`, `botLogic.ts`, avatar palettes). Stored *user* avatars may still be emoji from older profiles — `PlayerAvatar` resolves them, so nothing breaks.
- `AvatarPicker` replaced the emoji palette with a curated set from these icons.

⚠️ **Holes are real holes** (`fill-rule="evenodd"`), never a shape painted in the background colour — that only works on one of the two themes. But evenodd cuts both ways: **two overlapping shapes XOR into a hole**, which is how `hash`, `globe` and `board` first rendered as checkerboards. Shapes that should union must not overlap; only ring-and-hole constructs may.

⚠️ `SpinnerWheel` draws on a `<canvas>`, where a React `<svg>` cannot go — it feeds the same path data to `new Path2D(...)`, so the wheel shows the identical glyph.

Pinned by `src/tests/icons/iconSet.test.tsx`, including a scan that fails if an emoji reappears in rendered code (console logs and doc comments are exempt).

### The checkout table is validated, not spot-checked
`src/tests/data/checkoutTable.test.ts` walks **every** route in
`src/data/checkoutTable.ts` and asserts it sums exactly to its score, finishes on
a double, and fits in three darts. A typo in one of ~162 entries would otherwise
tell a player to throw at the wrong bed and nothing would catch it.

⚠️ `'25'` (outer bull) is the **single** token outside the `S`/`D`/`T` + `Bull`
scheme, used once, in the 125 finish. It is standard darts shorthand and the
strings are only rendered, never parsed — pinned as a known exception so it is
not "fixed" by accident.

⚠️ The bogey guard in `getCheckoutSuggestion` and the absence of those scores
from the table are **two independent mechanisms** that agree. Mutating either
alone changes no behaviour (an equivalent mutation, not a gap in the tests).

### `convertScoreToDarts` has a correctness backstop
The greedy reconstruction cannot land exactly on every total — `Math.floor(x/3)`
drops the remainder, and the loop can spend three darts with score left over.
That returned a short reconstruction for **36 of 172** throwable scores (141 came
back as 140). Because `CONFIRM_THROW` derives a turn from
`calculateThrowScore(darts)`, **typing 141 on the numpad deducted 140**.

`decomposeScoreExactly` now substitutes an exact decomposition whenever the
greedy result does not add up. The other 136 reconstructions are byte-identical,
so the heatmap distribution is unchanged.

### Bots may bust — that is not a defect
The "smart bot" check only guards the dart the bot *hits*. A missed dart lands on
a neighbouring bed with no such check, so roughly one dart in six busts from a
tight remainder. Real players bust too and the reducer voids the turn. The
guarantee the tests pin is *"never produces a dart that could not be thrown"*.

### ⚠️ CONFIRM_THROW does not advance the player
`NEXT_PLAYER` is a separate dispatch. On a checkout, `CONFIRM_THROW` already
handles the leg/match transition and an extra `NEXT_PLAYER` would skip somebody's
turn — which is why bot auto-play dispatches it only conditionally. Pinned in
`gameReducer.turns.test.ts` so the two never get merged.

### Admin usage overview (`/api/admin/users`)
`GET /api/admin/users` returns, per user, `last_active`, `match_count`,
`training_count`, `usage_count` and `activity` — 30 daily counts, **oldest
first**. A user owns no matches directly: they own tenants, which own matches and
training sessions; both are counted, because someone who only trains is still
using the app.

⚠️ **Two grouped queries, never one per user.** With four accounts an N+1 is
invisible, but this endpoint renders a table that grows with the user base.
Buckets are whole UTC days.

Rendering: `ActivitySparkline` (bars scaled to the row's **own** maximum — the
question is "when was this person active", not "who is most active") and
`utils/activity.ts` (`relativeTime`, `recencyOf`) for the "last seen" column.
⚠️ `relativeTime` treats a future timestamp as "just now": client and server
clocks disagree, and "in 3 days" would be nonsense.

### Who can file what
| | Bug report | Debug flag |
|---|---|---|
| Signed-in user | ✅ create, read own | ❌ 403 |
| Admin | ✅ read all, set status/notes | ✅ full |

`/api/bug-reports` carries only `authenticateToken`; `/api/debug-flags` adds
`router.use(requireAdmin)` to **every** endpoint. Bug reporting was always open
to all users — what was missing was a way to find it. Since 0.43.0 both live in
`ReportActions` (bug for everyone, flag for admins): at the foot of the rail
from md up, in the PageShell title row (and the home header) on phones. Never
as a fixed FAB again — it covered content on every phone page (test-guarded).
`utils/reporters.ts` builds the admin "filter by user" options from the rows on
screen, not from the user table.

### Player list ordering (`src/utils/playerOrder.ts`)
One rule, applied once in `PlayerContext` so every picker inherits it: **real accounts before bots and generated test/guest profiles; within a group, most games played first; name as a stable tiebreak.** The API returns players newest-first, which used to put a throwaway `Guest 417` and every bot above the people who actually use the app. `isGeneratedPlayer` anchors its patterns at the **start** of the name — a player called `Tom "Guest" Weber` is a real person and must not be demoted. The leaderboard applies the tier rule too, but keeps its own metric sort inside each group.

### Lazy-Loaded Heavy Modules
These modules used to ship eagerly and were extracted into their own chunks during the Sprint 1 bundle pass. Anyone touching them: keep them lazy.
- `xlsx`, `jspdf`, `jspdf-autotable` — dynamic-imported inside `exportImport.ts`
- `html2canvas` — dynamic-imported inside `screenshot.ts`
- `canvas-confetti` — dynamic-imported via `celebration.ts`
- `recharts` — extracted into `src/components/game/ThrowChart.tsx` (lazy in `GameScreen`) and `src/components/stats/MatchChart.tsx` (lazy in `MatchHistoryPage`)

### Type System
- Core types: `src/types/index.ts` (Match, Player, Dart, Throw, GameSettings, BugReport)
- API types: `src/types/api.ts` (typed request/response interfaces)
- Achievements: `src/types/achievements.ts`
- Personal bests: `src/types/personalBests.ts`
- Debug flags: `src/types/debugFlag.ts`

### X01 Numpad Input (`src/components/game/ScoreInput.tsx`)
- Numpad-Modus: Zahl tippen + **Enter** = Wurf-Total übernehmen UND committen in einem Schritt (kein extra OK-Klick). Race-sicher via `pendingConfirm`-Flag + `useEffect` auf `currentThrow.length` (dispatches sind async, direkter `onConfirm()`-Call würde stale state lesen).
- Edit-Modus (Dart-Slot angeklickt): Enter wird zu "Set", ersetzt nur den gewählten Dart, **kein** Auto-Commit.
- ScoreInput rendert in `GameScreen.tsx` **über** Dartboard-Helper + CheckoutSuggestion — Eingabe oberhalb sichtbar ohne Scroll.

### Game Modes
- **X01** (301/501/701) - `GameScreen.tsx` (main game screen, persisted via GameContext + API)
- **Cricket** - `CricketGame.tsx` (own turn state + `turnHistory` undo, scoring in `utils/cricket.ts`, localStorage via gameStorage). ⚠️ It must NOT use GameContext: it did, and replaced running X01 matches, posted itself as an X01 match and polluted career stats.
- **Around the Clock** - `AroundTheClockGame.tsx` (Hit/Miss input, standalone state with turnHistory undo)
- **Shanghai** - `ShanghaiGame.tsx` (standalone state with turnHistory undo + auto-confirm)
- **Online Multiplayer** - every `game:throw` carries `expectedRemaining`; `applyThrow` rejects only a stale CHECKOUT (`score === expectedRemaining` but the remaining moved on; the client says "enter it again") — a typed total means the same on any screen and is always booked (0.47.2: rejecting it stalled the game), and the panel blurs the clicked button after sending — a focused checkout button once re-sent the old checkout on the next leg's Enter (0.47.1). `OnlineMultiplayer.tsx` (lobby, room, chat) + `OnlineGamePanel.tsx` (scoreboard, score pad, winner, rematch). Socket.IO; rooms in server memory (`server/src/socket/`), no persistence — a deploy ends running online games. Room logic is pure and tested (`rooms.ts`): **seats are keyed by a stable id derived from a client secret** — the browser keeps `getOnlineClientSecret()` (localStorage) and sends it ONLY in `player:join`; the public seat id is `seatIdFromSecret()` (SHA-256), which the server returns via `session:identity`. ⚠️ Never use the sent value itself as the seat id: seat ids are broadcast, and 0.17.0 did exactly that — anyone could copy an id and take over a seat (pinned in `socketRooms.test.ts`, including a source check on the handler). Never the socket id either; a disconnect mid-game holds the seat `RECONNECT_GRACE_MS` (60 s) and `player:join` with the same id rebinds it (`room:rejoined`). The throw-off alternates per leg (`legStarterIndex`) and per rematch (`starterIndex`). Visit totals are pre-checked by `utils/onlineVisit.ts`; the server re-checks (double-out from the last dart). Pinned end to end by `e2e/online.spec.ts` (two browsers).
- **6 Training Modes** - `TrainingScreen.tsx`

All game modes except Online Multiplayer persist state to localStorage and appear in the Resume Game screen (`/resume`). See "Game State Persistence" below.

## Critical Patterns & Pitfalls

### Achievement unlock rules (0.24.0)
- Pure rules in `src/utils/achievementRules.ts`: `meetsRequirement` (exact / `below` = strictly under / lower-better ≤ / else ≥), `LOWER_IS_BETTER` (`leg_visits_min` is NOT in it — "mindestens 20 Würfe"), `allAchievementsReached` (the two "all achievements" do not wait for themselves), `legsWonInMatch`/`matchScore` (`MatchPlayer.legsWon` resets every set — never use it for whole-match checks), `tonsInMatch` (all 100+ buckets), `isZeroVisit` (a bust is stored with score 0 but is not a zero visit), `nextMissStreak`, `minCheckoutAttempts` (read from "min. N Versuche" in the description).
- **Numpad darts carry `estimated: true`** (`numpadDarts`, typed single-dart replacement). The hook judges dart patterns, checkout doubles and one/two/three-dart checkouts only when `hasExactDarts(darts)`.
- `checkAchievement` modes: `absolute`, `increment`, `max` (keep the larger — for session-scoped sets like distinct checkout values). Option `attempts` gates checkout-percentage tiers.
- Bots never earn achievements: the context reads the player list (`useOptionalPlayers`) and returns early in `checkAchievement`/`checkStreakProgress`/`unlockAchievement`.
- Streak-type achievements must go through `checkStreakProgress` — `checkAchievement` skips them.
- Distinct opponents and "every training mode N times" come from `calendar-stats` (`distinctOpponents`, `minSessionsAllTraining`). Day keys there use `server/src/utils/dates.ts` `localDateKey` — `toISOString()` is UTC and broke every daily streak on the Berlin VPS.
- `checkLegAchievements` evaluates each `match.id:leg.id` once (undo re-announces legs).
- Known limits: streak refs live in the hook and reset when the game screen remounts; distinct checkout values are counted per session (progress keeps the maximum); a throw-level undo cannot take an unlock back; Cricket/ATC/Shanghai are not stored as matches, so "all modes tried" cannot see them.

### Achievement System Persistence
- 462 achievements defined in `src/types/achievements.ts` (frontend is source of truth for definitions); retired ones live in `RETIRED_ACHIEVEMENTS` — never awarded or counted, but `getAchievementById` still finds them so holders keep seeing them (0.49.3: `perfect_visit`)
- Increments carry the visit position as `visitKey` (match:leg:player:visit) and count once per metric — undo + re-entry used to count a visit twice. Score streaks (`score_60_plus` etc.) are computed from the match's own visits via `trailingRun`, so an undone visit leaves the streak.
- DB table `player_achievements` stores unlock records and progress (no FK to legacy achievements table)
- Achievement IDs use underscores (`first_game`, `ton_80` = first 180, `max_out` = ten 180s) — legacy DB had dashes (`first-180`), don't mix. ⚠️ `first_180`/`ten_180s` are NOT ids. Check an id exists before using it in a test: an unknown id is a silent no-op in `unlockAchievement`, so the test asserts nothing.
- `AchievementContext` unlock flow: save to localStorage immediately, then API call with retry (2 attempts + pending queue)
- Failed API syncs stored in `achievements_pending_sync` localStorage key, retried on next session load
- On page load: localStorage cache shown instantly, then API data merged (API wins on conflicts)
- **CRITICAL**: Progress endpoint must NOT overwrite already-unlocked achievements (checks `unlocked_at IS NOT NULL`)
- Notification cards are manually dismissed (no auto-dismiss), multiple stack vertically
- `dismissNotification(index)` — index 0 = currentNotification, index 1+ = queue items

### Achievement Scope System
Each achievement has a computed **scope** (round/leg/match/career/training/event/meta) indicating its trigger context:
- Scope is NOT stored on each achievement object — computed by `getAchievementScope()` from `METRIC_BASE_SCOPE` map
- `METRIC_BASE_SCOPE` in `src/types/achievements.ts` maps ~167 metrics to their base scope
- Priority: explicit `scope` field → streak type = career → domain-locked (training/event/meta) → count with target > 1 = career → base scope → fallback career
- `getScopeColor()` returns hex colors, `getAchievementsByScope()` filters by scope
- UI: scope filter buttons + colored scope badges on AchievementsScreen and AchievementNotification
- Self-referencing achievements (metric `achievements_unlocked`, type `special`) have target dynamically patched to `ACHIEVEMENTS.length` after array definition

### Bot System
- Bot players stored in DB like regular players (`is_bot`, `bot_level` 1-10 columns)
- Auto-play in `GameScreen.tsx` uses `useRef` for `isBotPlaying` flag (NOT useState - prevents re-render loops)
- Bot dispatches: ADD_DART -> CONFIRM_THROW -> (conditionally) NEXT_PLAYER
- **CRITICAL**: Auto-confirm useEffects MUST skip bots (`if (currentPlayer?.isBot) return`) to prevent double NEXT_PLAYER
- **CRITICAL**: On bot checkout, do NOT dispatch NEXT_PLAYER — CONFIRM_THROW already handles leg/match transition
- `isBotPlayingRef.current = false` MUST be set BEFORE `dispatch({ type: 'NEXT_PLAYER' })`

### Game Navigation
- Game screens leave with `navigate('/')` (since 0.11.0). They used a hard `window.location.href = '/'`, i.e. a full reload of the app just to show the menu, citing "useEffect interference" that no longer reproduces. **Pinned by `e2e/game-flow.spec.ts`**: it plays a visit, pauses & leaves, asserts no reload happened (a window marker survives) and resumes the match from the DB. Putting the hard redirect back makes that test fail.
- Leaving X01 calls `pauseCurrentMatch()` (holds the save flag, one save) before navigating.
- GameScreen uses multiple `useRef` flags: `isNavigatingAwayRef`, `forceNewGameRef`, `resumeRequestedRef`

### Navigation (0.47.0)
- Five destinations: Start, Statistik, Erfolge, Spieler, **Konto** (`/me`, `components/account/AccountHub.tsx`). Konto holds account, subscription, settings, guide, shortcuts, contact, bug report, admin. There is no account dropdown any more — don't bring one back into a page header.
- `navigation/navSection.ts` maps every path to its destination (sub-pages light up their section; unknown → home). Add new routes there. Destinations are `<Link aria-current="page">`, testids `nav-<section>`.
- Pages reached from Konto (`/settings`, `/account`) go back to `/me`.

### Navigation & home (0.12.0)
- `components/navigation/AppNavigation.tsx`: M3 bottom bar (< md) / rail (≥ md); visibility from `navVisibility.ts` (signed in, not a game route, not a public page). `NavAwareContent` in App.tsx pads the content for it.
- Home (`MainMenu.tsx`): the rematch button navigates to `/game?new=1&quick=1`; GameScreen then pre-selects the last players (`lastPlayerIds`) and starts with the last settings (`utils/matchSetup.ts`). Pinned by `e2e/game-flow.spec.ts`.
- Game screen below `lg`: `ScoreStrip` replaces the stacked `PlayerScore` cards and ScoreInput hides its own "remaining" header. `e2e/layout.spec.ts` asserts the confirm button and all scores are on screen at 390×844 and 1280×800. ⚠️ Locators like `getByText('501')` must add `.locator('visible=true')` — the strip exists (hidden) on desktop too.
- ScoreInput has three modes (`numpad` / `darts` / `quick`, remembered in `sotd-input-mode`); the dart grid adds exact beds.

### Typed totals, corrections, honest heatmap (0.32.0)
- **Heatmaps count exact darts only.** A numpad total is reconstructed into guessed darts (`estimated: true`, no coordinates since 0.32.0). `exactDarts`/`exactShare` (`utils/heatmap.ts`) filter every heatmap: live, match history, and the stored player aggregate (`updatePlayerHeatmap` filters itself, so training is covered). `ExactShareNote` shows "N of M darts recorded exactly"; a board with only typed totals shows `heatmap.only_typed`. Old aggregates may still hold guessed T20s — they carry no flag, nothing to recompute.
- **The stored aggregate is booked by visit id** (`diffVisitDarts`): new visit adds, vanished visit (undo) subtracts, changed visit swaps. ⚠️ The old effect booked "the last visit whenever its id changed" — an undo made the previous visit the last one and booked it a second time. No status gate: the checkout that completes a match arrives with `completed`.
- **`EDIT_THROW { throwId, darts }`** (rules in `utils/editVisit.ts`): in the leg in play it replaces the darts and re-scores every later visit (`evaluateVisit` in order); a correction that would create a checkout is refused (finishing has its own flow — undo and retype). In a finished leg / completed match only a swap with the same score, remaining and bust is allowed (how a typed checkout was thrown). Stats via `recomputePlayers` (shared with undo). GameScreen checks with `editVisit` first so a refusal can say why.
- **Undo of a typed visit = sum correction:** ScoreInput is `correcting` when `isEditingThrow` and every dart in the input is estimated: "60 → _", typed total + Enter → `onReplaceVisit` (CLEAR + ADD + confirm), Esc / empty Enter keep the visit. The darts stay in the input meanwhile, so a refresh loses nothing.
- **"How was it thrown?" chips** (`VisitChips`, `utils/decompose.ts` `likelyDecompositions`): for the newest visit if it is a typed total of a person (not bust, > 0). Ranked by a plausibility model (singles before trebles, aim clusters 20/19/18, one aim per visit); a checkout ends on a dart that satisfies the out rule. A tap = `EDIT_THROW` with the same total. The chips never take focus (pointerdown prevented) — Enter stays with the numpad.
- **Correcting older visits:** hero last-visit pills (`visit-pill`) and the pencil in the visit history (`history-edit`) open `EditVisitDialog` (Summe / Darts, the grid is the shared `DartGrid`). Typed visits show "Summe getippt" in the history instead of invented darts.
- Insight cards follow `visitRevision` (ids + scores + darts), not the visit count — a correction changes no count.

### Redo (0.35.0)
- `GameState.redoStack` (persisted since 0.40.0, see below; newest-undone LAST = top comes back first). The exported `gameReducer` wraps `baseReducer`: UNDO_THROW/UNDO_END_MATCH push what disappeared; CONFIRM_THROW pops the top if the confirmed darts equal it (`sameDarts`: segment + multiplier) for the player at the oche, otherwise clears; START/EDIT/REMOVE_PLAYER/END/RESET clear, LOAD restores a saved stack or clears.
- `REDO_THROW` re-books via the real CONFIRM_THROW (+ NEXT_PLAYER unless it was a checkout), then keeps going while the top belongs to a bot at the oche — the mirror of `skipBots`. Re-booked visits get new ids (heatmap books by id, so that is right).
- `redoTarget(state)` decides availability (top player at the oche, input empty or holding exactly the top's darts); GameScreen labels the button from it. Typing a different visit kills the history — pinned in `gameReducer.redo.test.ts`.
- `shouldHandleGameKey` lets Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z and Ctrl/Cmd+Y through (never with Alt).
- Since 0.40.0 the stack is persisted in `state-of-the-dart-active-redo` (`{matchId, stack}`, in `DEVICE_GAME_KEYS`, written in progress/paused, same first-render guard as the active throw) and handed to `LOAD_MATCH` as `redoStack`; `sanitizeRestoredRedo` keeps it only if every entry is valid (player of the match, throwable darts, id not booked any more). Any other LOAD_MATCH still clears it.

### Avatar sizes (0.35.1)
- `PlayerAvatar` sizes: xs 32 / sm 40 / md 56 / lg 72 px / xl 96→128. Use `xs` only where a row must stay low (heatmap player chip).
- The glyph is a percentage of its disc: `glyphFill`/`avatarGlyphSize` (`icons/avatarFill.ts`), per kind (game icons fill their grid, app icons carry padding). A hand-made avatar disc must use `avatarGlyphSize(avatar)`, never a pixel size — pinned by `avatarSize.test.tsx`.
- Hero stat tiles: `TILE`/`TILE_LABEL`/`TILE_VALUE` in `HeroCard.tsx`. Legs to win everywhere = `LegPips` (0.35.2: hero tile, phone hero line, `PlayerRow`); the sentence stays sr-only in `legs-to-win` / the row.

### Emoji avatars (0.35.0)
- Value `em:<emoji>`; a BARE emoji (old profiles) still goes through `iconForEmoji` — never change that, it would silently change existing avatars. `AvatarGlyph` draws `em:` as SVG `<text>` (viewBox 100), so `size` incl. `100%` works like for icons; SpinnerWheel draws a `<text>` in the wedge.
- Catalogue: `node tools/gen-emoji.mjs` (devDependency `emojibase-data`) writes `emojiData.ts` (lazy — `emojiSource.ts` `loadEmojiData`/`useEmojiData`; a test fails on any static import) and `emojiGroups.ts` (eager, keys + count). Rows: `[emoji, group, de, en, keywords, skins?]`; component group and loose regional letters are left out; skins = the five uniform tones.
- The emoji guard in `iconSet.test.tsx` exempts `emojiData.ts` only. The picker writes its skin-tone swatches as `\u` escapes for that reason.
- Searching the picker matches icons AND emoji ("Drache", "Wolf" exist in both) — scope test locators to `icon-grid` / `emoji-grid`.

### Avatar icons from game-icons.net (0.33.0)
- 165 single-colour glyphs, CC BY 3.0, stored as avatar value `gi:<name>`. Originals + `manifest.tsv` (group, name, author, source path) in `tools/avatar-icons/`; `python3 tools/gen-avatar-icons.py` writes `src/components/icons/avatarCatalog.ts` (groups/authors, eager) and `avatarPaths.ts` (path data, **lazy** — `avatarSource.ts` `loadAvatarPaths`/`useAvatarPaths`). ⚠️ Never import `avatarPaths` statically: it would merge ~127 kB gzip into the main chunk (`e2e/avatars.spec.ts` searches the eager JS for path data).
- Render every player/profile avatar with `AvatarGlyph` (not `<Icon name={iconForEmoji(avatar)}>`): game icons use a 512 view box and the default **nonzero** fill — evenodd would punch wrong holes. `SpinnerWheel` draws them in its own SVG (scale 30/512).
- Labels in `avatar_picker.gi.<name>` (de/en, the picker searches them); credits in the picker footer and the imprint ("Bildnachweise"). Adding an icon: SVG + manifest row + both labels, re-run the generator; `avatarIcons.test.tsx` checks all of it.

### TV scoreboard (0.31.0)
- `/scoreboard` renders a snapshot published by GameScreen (`ScoreboardPublisher` → `utils/scoreboard.ts`): BroadcastChannel `sotd-scoreboard` for live updates plus a localStorage copy (`state-of-the-dart-scoreboard`, in `DEVICE_GAME_KEYS`) for a window that opens mid-match and for the `storage`-event fallback. Same device and browser only — no backend.
- ⚠️ The scoreboard must never use GameContext: a second window restoring the match there could write a stale state back. It only reads snapshots; `isNewer` drops older ones (publish stamps are strictly increasing, `nextStamp`).
- Moments come from the difference between snapshots (`momentBetween`): match won > leg won > newest visit (bust/180/ton/visit), only when a player's `dartsInLeg` grew — an undo shows nothing.
- ⚠️ No exit animations on the hero content: framer runs them on requestAnimationFrame, which sleeps in a window that is not in front (Playwright's second page, a TV window behind another) — the old content lingered in the DOM. The first render does not fade in either.

### Feedback ladder (0.29.0)
- One effect in GameScreen (`seenThrowsRef`) reacts to the newest booked visit: level from `feedbackLevel`, PB chips from `personalBestHits` against baselines read once per match from `storage.personalBests` (`pbRef`, raised as records fall). Checkouts are skipped there — the leg overlay celebrates them (recap, radial burst, morph, best-leg chip).
- `HeroMoment` sits at `z-[10000]` (above the achievement stack at 9999) and is `pointer-events: none`; canvas-confetti uses `zIndex: 10001`. Keep both — below the toasts the moment was invisible.
- Only real records: `highestCheckout` in personal bests is never written, so it is not used. `shortestLeg` is stored as visits × 3 and compared only for 501.
- `react-confetti` is gone; use `burst()` (`utils/celebration.ts`).

### Game screen "Arena" (0.28.0)
- Scoreboard = `Spotlight` → `HeroCard` (player at the oche, `data-hero`, `aria-current`) + `PlayerRow`s (`role=listitem`). Shared `layoutId`s `spot-<id>`, `spot-name-<id>`, `spot-rest-<id>` make the turn change one morph. All keep `data-testid="player-card-<name>"`.
- Layout from `useWindowClass()` (`hooks/useWindowClass.ts`, pure `widthClassFor`/`paneCountFor`): 1 pane (compact/medium, input in a sticky bottom dock `input-dock`, insights in `Dialog variant="sheet"`), phone landscape keeps `ScoreStrip` + input, 2 panes (expanded), 3 panes (large/xl, `context-pane` with board + insights). GameScreen builds `spotlight`, `scoreInput`, `boardHelper`, `insights` once and places them per layout — don't duplicate the JSX.
- `html:has([data-game-screen])` scales the root font-size above 1600 px — keep game-screen sizes in rem, not px.
- The remaining score is shown once (hero/row); ScoreInput shows `previewRemaining` under the total. The checkout route lives on the hero card (`checkout-route`).
- ⚠️ E2E clicks "on empty space" must avoid the context pane (right) and the toast stack (middle); `achievements-flow` clicks below the player rows.
- ⚠️ `Select.test` "multi-character prefix" depends on the typeahead window and fails under very high machine load (load avg > 100); it passes alone.

### Check rules, legs to win, numpad fold (0.27.0)
- In/out rules live in `utils/checkRules.ts` (`inRuleOf`/`outRuleOf` from the settings flags, `ruleSettings` writes consistent flags, `checkoutRoute` dispatches: triple → solver, else the table). Always go through `rulesOf()` → `evaluateVisit` — `VisitRules.inRule/outRule` are optional and fall back to the double flags, so hand-built rules in tests still work. `isBust` and `numpadDarts` take `boolean | CheckRule` (true = double).
- Triple out: 1 and 2 left are a bust; checkouts go up to 180. Bots and online play are still double-out only.
- Legs to win: `PlayerScore`/`ScoreStrip` take `legsToWin` (match or set value).
- Numpad: folded by default only when `(hover: hover) and (pointer: fine) and (min-width: 1024px)` — ⚠️ the width matters: Playwright's desktop Chromium reports a fine pointer at 390 px too, so without it every phone-sized E2E saw a folded numpad.

### Motion system (0.26.0)
- **`src/utils/springs.ts` is the one source of motion.** M3 specs (stiffness + damping ratio). `motion.ts` builds framer transitions with `toFramer()`; CSS gets them as `--m3-spring-<group>-<speed>` (`linear()`) + `-duration`, written by `node --experimental-strip-types tools/gen-springs.ts` between the `@generated springs` markers in `motion.css`. Change a spec → re-run the generator, or `springs.test.ts` fails.
- Effects springs are ζ = 1 (no overshoot); `AnimatedNumber` uses `TALLY` (ζ = 1) — a score must never overshoot and show a wrong digit.
- framer's `reducedMotion="user"` only stops transform/layout animations. Infinite loops on opacity/box-shadow need an explicit `useReducedMotion()` guard (pinned by the E2E check in `fast-play.spec.ts`).
- Never dim text with opacity, not even in an animation — pulse a ring or a surface instead (`.sotd-ring-pulse`).
- ⚠️ The SpinnerWheel offers a "X begins" button per player while it turns — do not shorten the spin under reduced motion, that removes the choice (and broke three E2E specs).

### Leg ranks (0.25.1)
- `legRanks()` (`utils/legRanks.ts`) — place in the current leg from confirmed visits, shared score = shared rank, all level = nobody. `RankStamp` draws it (`data-testid="leg-rank"`, `data-rank`), colour via `--rank-color: var(--m3-rank-N)` (`rankTone`: 1–4, 5 = neutral).
- `.sotd-rank-stamp` = a Bangers poster digit (0.46.0; was Google Sans Flex).
- `.sotd-rank-tint` uses an **outline**, not a box-shadow: elevation and the burning frame live on box-shadow. ⚠️ `.sotd-on-fire > :not(...)` forces `position: relative` on card children; the stamp is exempted there, otherwise it drops into the flow on the active card.

### Quick play (0.25.0)
- **The turn passes at once:** `confirmVisit` dispatches `CONFIRM_THROW` and then `NEXT_PLAYER` in the same tick (never on a checkout). The old one-second timer booked a visit typed inside that second to the previous player. The two actions stay separate (`gameReducer.turns.test.ts`).
- **Numpad total + Enter = `onCommitDarts(darts)`**: GameScreen adds the darts and confirms `[...currentThrow, ...darts]` in one handler. Don't go back to "add, then confirm in an effect" (`pendingConfirm` remains only as a fallback for a ScoreInput without `onCommitDarts`): keys typed before the effect saw three darts and were dropped.
- ScoreInput binds ONE keydown listener and calls `keyHandlerRef.current`, set in a dep-less layout effect — re-binding per render left a window with a stale closure.
- `autoNextPlayer: false` → `awaitingNextPlayer`: the confirm button becomes "Next: name", Enter passes the turn, all input is locked.
- Scoreboard remaining = `evaluateCurrent(currentThrow).newRemaining` (`shownRemaining`), so a bust keeps the old score and double-in counts. `remaining` (raw) still feeds ScoreInput/checkout.
- Leg overlay: tap/key closes it (layout-effect listener, before paint; Enter/Space are swallowed so they don't commit a 0 visit; the closing tap's click is swallowed so it doesn't press a key beneath), otherwise `LEG_WON_MS` (2.5 s). Bots wait while it is open. A set-winning leg shows the set (`legsWon` is already reset).
- Layout by `useMediaQuery(DESKTOP_QUERY)`: desktop player columns and the phone strip are MOUNTED per breakpoint, not hidden — a `hidden lg:block` column kept FireCanvas running on phones. ⚠️ jsdom has no `matchMedia` → unit tests render the phone layout.
- Phones: the checkout route sits inside the input card (`data-testid="checkout-route"`), the dartboard helper behind a toggle (`sotd-board-open`, per device).

### Game screen (0.20.0)
- **Refresh safety:** the running X01 match lives in `state-of-the-dart-active-match`, the unconfirmed darts of the current visit in `state-of-the-dart-active-throw` (`{matchId, darts}`; both in `DEVICE_GAME_KEYS`). `LOAD_MATCH` takes `currentThrow`, validated by `utils/restoredThrow.ts`, ignored when a bot is up. ⚠️ The throw-save effect skips the first render (no match yet) — writing `[]` there would erase the darts before the restore lands. Pinned by `e2e/refresh.spec.ts`.
- **Desktop columns:** from three players on, `leftPlayerCount = ceil(n/2)` cards sit left of the input, the rest right above the stats.
- ⚠️ **The fire slot must stay absolute (0.31.1):** `.sotd-on-fire > :not(…)` forces every direct child to `position: relative`; the slot (`.sotd-fire-slot`) is excluded and pinned `absolute; inset: 0`. Without that it collapsed to 0 px and the flames vanished for a whole release while all tests passed — `arena.spec.ts` now measures the canvas height.
- **Burning frame:** the hero card gets `.sotd-on-fire` (m3.css) plus the flames of ONE `<FireCanvas />` per match (since 0.30.0): `Spotlight` portals it into a host div (`.sotd-fire-host`) that `HeroCard` re-parents into itself `FLAMES_AFTER_MS` after a turn change and fades in. A canvas keeps its WebGL context when moved, so no context is built or lost per turn — that was a 400–450 ms long task on every change (measured via CDP; `loseContext` alone ~300 ms). Don't mount FireCanvas per card again. Light theme blends `normal`; reduced motion → still frame, no canvas.
- **Relay turn change (0.34.0):** `useHandover` (hooks) keeps the thrower as the hero card for `HOLD_MS` (450) after a visit in the same leg — DISPLAY only; `Spotlight` gets `activeIndex={shownPlayerIndex}` and `currentId` (the real player) for `aria-current` on hero and rows. Hero shows the visit as `ScoreDelta variant="stamp"`; the row it turns into gets no `from` (`snap.heroAtChange`). The arriving hero (`arrived`, not on first render) plays `NameReveal`, a uniform number grow and `.sotd-turn-ring`. ⚠️ The hero card moves with `layout="position"` and opens with a clip-path (removed when open) — growing it with `layout` squashed avatar and number on the slow `HANDOVER` spring. The checkout route is hidden while the hero still shows the thrower.
- **Turn change (0.31.1):** the hero card grows from the row (container morph, `springSpatialSlow`); avatar, name and remaining score fly as their own shared elements (`spot-avatar|name|rest-<id>`, `layout="position"` — never scale text). The row a hero turns back into has `layout: { duration: 0 }`: shrinking a card into a row squashed its text.
- **Turn change = M3 container transform (0.30.0):** `HeroCard` and `PlayerRow` share one `layoutId` (`spot-<id>`) on the CONTAINER, with `layoutDependency={turnKey}` and `springSpatialSlow` (`spotlightMotion.ts`). Content sits in a `layout="position"` wrapper (framer counter-scales it — text never stretches) and fades in early. Separate `layoutId`s on name/number made them fly independently and looked laggy. `ScoreDelta from` keeps "−60" visible on the remounted card.
- **Insights (0.30.0):** in 2/3-pane layouts the four insight cards (`insights-grid`, `insight-stats|history|chart|heatmap`) sit below the panes in two columns, always open, wrapped in `DeferredSection` (memo keyed on deferred throw count) so they re-render in the low-priority pass. On phones the sheet shows one at a time via `SegmentedButton` tabs (`insightsTab`). The live heatmap is computed only while visible.
- **Wheel layers (0.32.1):** the SVG turns inside `rounded-full overflow-hidden` with `will-change-transform`; the shadow is a still circle behind it. ⚠️ No `drop-shadow` filter on the turning SVG (re-rendered every frame) and nothing that lets the turning square's corners reach the scroll container (its scroll height changed every frame, a scrollbar came and went, the text beside it flickered). `wheel.spec.ts` asserts overflow 0 on every frame.
- **Wheel flapper (0.31.3):** every peg calls `knock()` — stop the running spring, `flap.jump()` (resets velocity), animate back with `velocity: 0`. With `flap.set()` each new spring inherited the old velocity and the flapper spun through 10^13 degrees. Size (0.31.4) portrait `min(92vw, 100dvh-21rem, 80rem)`, landscape `min(58vw, 86dvh, 80rem)` beside title/buttons; type sized with `clamp(…, min(vw, vh), …)` inline because `m3-*` classes have no responsive variants; spin `SPIN_TURNS` 6 / `SPIN_DRAG` 0.32 ≈ 6.5 s. Result and buttons share a grid cell (buttons stay `invisible`/`inert`) so the wheel never jumps.
- **Wheel (0.30.0):** `utils/wheelPhysics.ts` (friction + drag, winner first, μ by bisection; tested). `SpinnerWheel` keeps the e2e contract: dialog, buttons "X beginnt", "Überspringen (zufällig)". Labels size per name (12–16 px) between `LABEL_INNER`/`LABEL_OUTER`.
- **Leg standing:** since 0.25.1 the rank stamp (see "Leg ranks") replaces the glowing-board leader icon. The legs tile tints tertiary once `legsWon > 0` and springs + glows (`.sotd-leg-won`) only when the count rises during play; the previous count is kept as state adjusted during render, so mount/resume/undo do not replay it.
- ⚠️ **GameScreen has three identical `{/* Leg/Match Toggle */}` markers** (history, charts, heatmap). A replace anchored on one of them deleted the history and chart sections in 0.19.0 — anchor on something unique. `e2e/refresh.spec.ts` opens all three sections.

### Achievements in a game (0.21.0)
- `AchievementNotification` (mounted once in App) has two placements: **top** toast, and **center** stage. On game routes (`isGameRoute`) a `pointerdown` outside the stack (capture phase, not swallowed) dismisses all — but only in top placement.
- **Center** = the game screen's `celebrating` (leg-won overlay or completed match) published through `utils/celebrationMoment.ts`. Once centred, a batch stays centred until it is empty (latched by state adjusted during render, not an effect — `react-hooks/set-state-in-effect`). No outside close; "Continue" dismisses all.
- ⚠️ Achievements of one visit arrive one after another; a test that taps outside immediately sees the late ones reappear (correctly). Wait for them to land first.

### Numpad checkout (0.21.0)
- `numpadDarts(score, remaining, dartsLeft, doubleOut)`: a total equal to the remaining score under double-out becomes the checkout-table route (`routeToDarts` reads `T20/D12/S5/7/Bull/25`). Everything else still goes through `convertScoreToDarts`. Before, numpad checkouts busted (greedy darts rarely end on a double).

### PWA (0.11.0)
- The service worker is registered in `src/pwa/UpdatePrompt.tsx` (`registerType: 'prompt'`). A new version is offered as a snackbar and **never on a game route** (`utils/gameRoutes.ts`). Before 0.11.0 the built `sw.js` was never registered at all.
- One manifest: the generated `manifest.webmanifest`. No orientation lock.
- The service worker caches **no API responses** — they were cached per URL, not per account.
- `beforeinstallprompt` is captured at startup (`pwa/installPrompt.ts`); the home screen offers install after the first won match (`pwa/InstallCard.tsx`).
- Tests import `virtual:pwa-register/react` through an alias to `src/tests/stubs/pwa-register-react.ts` (vitest.config).

### Standalone Game Undo Pattern (ATC, Shanghai)
- Games outside GameContext (AroundTheClockGame, ShanghaiGame) use a `turnHistory` state stack for undo
- Each confirmed throw pushes a snapshot: `{ playerId, playerIndex, darts, prevProgress, prevDarts, prevHits }`
- Undo with current darts: removes last dart from `currentDarts`, cancels auto-confirm timer
- Undo with no current darts: pops last entry from `turnHistory`, restores player state, re-loads darts into slots
- Undo button enabled: `disabled={currentDarts.length === 0 && turnHistory.length === 0}`
- Auto-confirm (300ms after 3rd dart) uses `useRef` timeout, cancelable by undo
- **CRITICAL**: `restoringRef` flag prevents auto-confirm from re-confirming restored darts. When undo restores a turn from turnHistory, set `restoringRef.current = last.darts.length === 3` (NOT unconditionally `true`) BEFORE `setCurrentDarts(last.darts)`. The flag is only cleared inside the `currentDarts.length === 3` effect — setting it while restoring a shorter turn leaves it **stuck true** and silently swallows the player's next legitimate auto-confirm.

### Standalone Game Common Features (ATC, Shanghai, Cricket)
- **SpinnerWheel**: All 3 modes show `SpinnerWheel` for random starting player when 2+ players selected. `handleStartGame` → `setPendingGamePlayers` + `setShowSpinner(true)` → `handleSpinnerComplete` reorders players → `initGame(reordered)`
- **Pause dialog**: Back button during active game shows confirmation dialog with 3 options: Pause & Leave (keeps localStorage), End Game (clears localStorage), Cancel. Uses `resume.pause_title`, `resume.pause_and_leave`, `resume.end_game` i18n keys
- **Back button styling**: Game screen back buttons must have `glass-card px-3 py-2 rounded-lg text-white` + `{t('common.back')}` label

### Game State Persistence (gameStorage.ts)
- `src/utils/gameStorage.ts` provides `saveGameState`, `loadGameState`, `clearGameState`, `getLocalGameSummaries`
- Each game type has its own localStorage key (`state-of-the-dart-atc-game`, `-shanghai-game`, `-cricket-game`)
- 48h staleness threshold — auto-cleared on load if older
- **Save**: `useEffect` watching game state, gated by `!showSetup && !showWinner`. **CRITICAL**: Never include timer-driven state (like `elapsedTime`) in save useEffect dependencies — this causes 1Hz localStorage thrashing and UI flickering. Compute elapsed time dynamically at save time instead.
- **Restore**: validates saved player IDs still exist in PlayerContext, discards if below minimum
- **Clear**: on `handleStartGame()` (new game) AND on game completion (winner). NOT on Back button (game stays resumable)
- `ResumeGameScreen` merges localStorage games with API matches, sorted by timestamp
- `MainMenu` badge count includes localStorage games
- **Restore waits for `usePlayer().loading === false`** (guarded by a `restoredRef`). On mount the player list is still `[]`; restoring then made every saved player look deleted and cleared the save on every reload.

### One source for visit evaluation (`src/utils/visit.ts`)
`evaluateVisit(rules, legThrows, playerId, darts)` returns previous/new remaining, counted score, bust and checkout — including **double-in** (nothing counts before the first double). The reducer, every GameScreen auto-confirm path and the bot use it. Do not reintroduce a hand-written `remaining - score` check anywhere; six copies drifted apart before, and double-in could not be implemented at all.

### Darts per visit (0.23.0)
`dartsInVisit(t)` (`utils/scoring.ts`) is the only way to count darts for statistics: 3 per visit, the darts actually used for a checkout (`remaining === 0`, not a bust). ⚠️ Never sum `t.darts.length` for averages or darts-per-leg — numpad totals are stored as "plausible" darts (60 = one T20), which made a 60 a 180 average. Pattern checks on individual darts (e.g. "three misses") may still read `darts`. Stored averages were recalculated on 2026-10-05 (`server/scripts/recalc-averages/`, backup named there); seed data (`game_type 'X01'`, synthetic throws) is deliberately excluded from any such script.

### Resume list (0.23.0)
`GET /api/matches` adds `players[].remaining`, `currentLeg`, `totalVisits` for unfinished matches (`currentLegState`: last visit's `remaining` per player in the highest `leg_number`; busts keep it). `ResumeScoreTable` renders them; `legLeaderFromRemaining` marks the leader.

### Undo
`UNDO_THROW` takes back the last visit **across leg and set boundaries** and out of a match won by a checkout. `legsWon` resets every set, so it is recomputed by **replaying the legs** (`replaySets`), never by counting leg winners over the whole match. `{ payload: { skipBots: true } }` (used by the human undo button) steps over bot visits — otherwise the bot would re-commit its own restored darts. `UNDO_END_MATCH` on a checkout-won match delegates to the same undo.

### Mails (0.49.2)
- Sent as **support@celox.io** via `mail.celox.io` (credentials only in the VPS `.env`, same as `/etc/msmtprc`). Templates in `server/src/services/emailTemplates.ts`: always a text part + simple inline-styled HTML, no emoji in subjects, user input escaped. ⚠️ Gmail silently drops (250 OK, then nothing) HTML-only, emoji-heavy "verify your email" mails — check delivery in the Stalwart log (`docker logs stalwart`) AND in the mailbox.

### Free and premium (0.49.0)
- `server/src/services/plan.ts` is the rule and the limits; `src/utils/plan.ts` mirrors them (`plan.test.ts` fails on drift). Plan = premium for running trial / active / lifetime / admin, else free — **read from the DB per request**, never from the JWT.
- The server enforces with **402** `{code:'premium_required', feature, limit}`: players (3 own, one "Guest" exempt, rename checked), bots ≤ 5, 2 per match (new or growing roster; 8 for everyone), training modes, new tournaments, heatmap GET, history capped at 20. The online socket needs a token + premium (`socket/access.ts`).
- The app shows locks (`PremiumLock`), gates whole screens (`ProtectedRoute premium=…` → `PremiumGate`), and `PlanLimitDialog` answers every non-GET 402. Cricket/ATC/Shanghai and the TV scoreboard are client-only — the app is their only lock.
- A new premium feature needs: the server check, the app lock, `plan.*` texts in both languages, a line in `PREMIUM_PERKS`, and a case in `e2e/free-tier.spec.ts` (seeded free user `e2e-free@stateofthedart.test`).

### Deleting a match (0.48.1)
- Always through `deleteMatch` (matchStore): it leaves a tombstone in `deleted_matches`, and `upsertMatch` then returns `gone` (POST → 410). POST is create-or-replace — without the tombstone any device with a copy brings a deleted match back.
- After deleting on the client call `forgetMatch(id)` (GameContext): it clears the match from memory and the refresh copies (`ACTIVE_MATCH/THROW/REDO_KEY`). `persistMatch` forgets on its own on 410 (create) / 404 (update).

### Match persistence (`server/src/services/matchStore.ts`, `src/utils/matchApi.ts`)
- `POST /api/matches` is a full upsert: winner, `completed_at`, players and legs/throws are written on **every** save. The upsert branch used to write three columns only — no match in the DB had a winner.
- `PUT` writes a field only if it is **present** in the body; `null` clears. `toApiMatch()` therefore always sends `winner`/`completedAt` (as `null` when unset — `undefined` vanishes from JSON).
- All timestamps travel as epoch ms (INTEGER columns). Player rows carry `highestScore`, `dartsThrown`, `first9Average`.
- Career stats are added **once per match id** when a match is *won*, and rolled back if it is reopened (`statsBeforeRef` in GameProvider). An abandoned match (END_MATCH, no winner) is not a played game.

### Per-account cache
`TenantStorage` scope = `accountScope(user.id)` = `user_<id>`; `currentTenant.id` is that scope too, so `new TenantStorage(currentTenant.id)` is per account. The first account after the switch takes over the old shared `default` cache (`claimDefaultCache`, runs once). `logout()` clears the device's running games (`clearDeviceGameState`) and GameProvider drops its in-memory match when the account changes.

### Database Safety
- `ON DELETE CASCADE` throughout schema - deleting a user/tenant cascades to ALL related data
- No soft-delete mechanism exists
- Master admin: `martinpaush@gmail.com` (auto-granted admin rights on DB init, never remove)

### Debug Flag & Logging System
- In-memory ring buffer (`logBuffer`) captures ALL logs regardless of environment (production included)
- Console output remains environment-gated via `logger.ts`; ring buffer is independent
- Admin users see a floating Flag button (`DebugFlagButton`) — creates a snapshot: log buffer + screenshot + browser info + game state + route
- `api.ts` `apiClient()` automatically logs all API requests/responses/errors with duration (no body logging for security). Thrown errors carry the HTTP `status` (use `err.status === 409` etc., NOT `err.response.status` which doesn't exist). On a **401 for an authenticated request** it dispatches a global `auth:unauthorized` event; `AuthContext` listens → `logout()` + redirect to `/login`, so an expired token doesn't leave the user silently failing every write.
- Global error handlers in `App.tsx` capture `window.error` and `unhandledrejection` events
- Route changes logged as `navigation` category via `RouteLogger` component
- Game events (ADD_DART, CONFIRM_THROW, etc.), achievements, and auth state changes also feed the buffer
- Admin Panel has a "Debug Flags" section with status workflow: `open → investigating → resolved/dismissed`
- "Copy for AI" button formats the entire flag (logs, state, browser info) as structured text for AI analysis

### Public changelog (0.50.0)
- `/changelog` (public route, English only, `lang="en"`) renders `src/data/publicChangelog.ts`. **Every release a player would notice adds an entry at the top** — `publicChangelog.test.tsx` fails if the first entry is not the `package.json` version.
- Write for players: what they see or can do. Never security fixes, infrastructure, admin tools, costs, prices, payment providers, mail, data or backups — a forbidden-word test guards it. Leave a security fix out entirely rather than saying "security fix".
- Linked from the footer version number and Account → Help.

### Internationalization
- react-i18next, five languages (0.50.0): `de`, `en` bundled; `it`, `es`, `fr` load on demand — always switch with `changeAppLanguage()` (`i18n/config.ts`), never `i18n.changeLanguage` directly, or the lazy file is never fetched. The list is `i18n/languages.ts` (`APP_LANGUAGES`, `languageFromBrowser`: signed out the browser decides, unknown → English). Missing keys in it/es/fr fall back to English. `<html lang>` follows the active language.
- **A new key goes into all five files.** German is the source for wording; translate en/it/es/fr. The guard fails on a missing key, a placeholder/tag mismatch or a file that is mostly English. Plural `_other` keys get a `_many` twin in it/es/fr (same text) — those languages have that CLDR form.
- Never import it/es/fr JSON statically (guarded) — each is ~150 KB.
- The unit setup and Playwright (`locale: 'de-DE'`) pin the browser to German, since tests read German labels.
- Always use `t('namespace.key')` for user-facing text, never hardcode strings. Add every key to BOTH files.
- Namespaces: the old feature ones (`common`, `game`, `stats`, …) plus one per component since 0.14.0 (`stats_overview`, `game_screen`, `guide`, …). Reuse `common.*` where it fits.
- **Guarded** by `src/tests/i18n/i18nGuard.test.ts` (scanner `scanLiterals.ts`, TypeScript AST): no literal text in JSX — children, readable attributes (`aria-label`, `title`, `placeholder`, `alt`, `label`) and strings reaching JSX through `?:`/`&&`/`??`; no `language === 'de' ? 'text' : 'text'` forks (locale codes and data fields like `nameDE` are fine); identical keys and `{{placeholders}}` in both languages; every static `t('a.b')`/`i18nKey` exists. Keys built at runtime (template literals) are not checked — keep those few.
- **Exempt:** the three German legal pages (`components/legal/*`) — the German version is binding.
- **Achievements:** German definitions in `types/achievements.ts` are the source; translations under `achievement_defs.<id>.{name,description}`. Render ONLY via `achievementName(a, t)` / `achievementDescription(a, t)` (`utils/achievementText.ts`) — `achievementDefs.test.ts` pins de.json word for word to the definitions and fails on `{achievement.name}` in JSX. After editing an achievement text, update both locale files. `{{target}}` in a description is filled with `requirement.target` (the "all achievements" count is computed at runtime).
- Exports (`utils/exportImport.ts`) use `i18n.t('export.*')`; adaptive bot names are written in the language active at creation (`bots.player_name`). Match names (`matchNames.ts`) and heatmap bed names are English/darts notation on purpose.
- Plurals use i18next `_one`/`_other`; rich text uses `<Trans components={{ b: <strong/> }}>`; the English uses "triple" and "visit".
- **App renders no emoji — also not inside translation strings.**

### Accessibility (0.14.0)
- **Live region:** `components/game/GameAnnouncer.tsx` + pure `utils/announce.ts` announce visits, busts, leg/match wins and undos (`aria-live="polite"`, visually hidden). Mounted in GameScreen; pinned by `e2e/a11y.spec.ts`.
- **Touch targets:** `.m3-icon-button`, `.m3-chip`, `.m3-button` get an invisible `::after` hit area of at least 48×48 (`min(0px, (100% - 48px)/2)` offsets). ⚠️ `::before` is the state layer — do not reuse it. Everything else must reach WCAG 2.5.8's 24×24 (a checkbox counts its `<label>`).
- **Clickable = control:** `src/tests/a11y/clickables.test.ts` fails on any `<div|span|motion.div … onClick>` without a role/key handler. Overlay backdrops carry `data-backdrop` (Escape is their keyboard path). The SVG `Dartboard` is exempt — the dart grid in ScoreInput is its keyboard/screen-reader equivalent.
- **Shortcuts:** `?` opens `ShortcutsDialog` (mounted in App); uses `shouldHandleGameKey`, so typing `?` in a field does nothing.
- `Dialog` takes `ariaLabel` when it draws its own header (UserGuideModal).
- `e2e/a11y.spec.ts` runs axe-core (WCAG 2.1 A/AA, serious+critical; contrast is left to `contrast.spec.ts`) on 21 routes and in play for X01, Cricket, ATC and Shanghai, and measures hit areas. Its cross-check injects an unlabelled slider and two small buttons — keep it; the first version of the target check measured only M3 classes and would have missed the 2-px player name.

### UI Conventions
- **Back buttons**: use the `<BackButton>` component (`src/components/common/BackButton.tsx`) — now an M3 tonal button with a leading `<ArrowLeft>` + `t('common.back')`. Pass `label` for custom text. **Do not** inline a new back button. For compact in-game back nav, a `<Button variant="tonal" size="sm" icon={<ArrowLeft size={18}/>}>` is the accepted inline form.
- **Active/selected state**: selected/active surfaces use a **primary ring** — `ring-2 ring-[var(--m3-primary)]` (or `ring-4` for the in-game PlayerScore active player) on a `bg-surface-container-high`; unselected = `bg-surface-container border border-outline-variant`. (Pre-M3 this used `border-success-500`/`ring-success-500`.) `success`/`error` roles are reserved for win/loss + resolved/destructive status.
- **Themes**: `'modern'` (dark, default) and `'modern-light'` (light). Legacy themes auto-mapped to `'modern'`
- **Screenshots**: html2canvas excludes elements with z-index >= 50

### Mobile & Tablet Optimization
- **Horizontal scroll**: `overflow-x: hidden` on `html, body` in `index.css` — prevents any horizontal scroll globally
- **Viewport**: Use `min-h-dvh` (NOT `min-h-screen`) — adapts to mobile browser address bar
- **Safe areas**: `body` has `env(safe-area-inset-*)` padding in `index.css` for iPhone Notch/Dynamic Island/Home Indicator
- **Touch**: `touch-action: manipulation` on `*` in `index.css` — eliminates 300ms double-tap-zoom delay
- **SVGs**: Always use `viewBox` + `max-w-full h-auto` on large SVGs (e.g. Dartboard) so they scale down on narrow screens
- **Responsive patterns**: Use `sm:` breakpoint for phone→tablet transitions (e.g. `p-2 sm:p-4`, `text-xl sm:text-2xl`, `gap-1.5 sm:gap-2`)
- **Charts**: Wrap `<ResponsiveContainer>` in responsive-height divs (e.g. `<div className="h-[220px] sm:h-[300px]">`) with `height="100%"`
- **Tailwind JIT**: Never use dynamic class strings like `` `md:grid-cols-${n}` `` — use lookup objects with full class strings instead
- **Pagination**: Show max 3 page buttons (not 5) for compact mobile layout
- **Overflow**: Use `truncate` on player names, `line-clamp-2` on descriptions, `overflow-x-auto` + `min-w-[...]` on wide tables

## In-app landing (0.48.0)
- `/` signed out = `components/landing/Landing.tsx`; `/willkommen` only redirects. Sign-up/in is on the page (`JoinPanel`, twice) — keep it there.
- `LegDemo` darts (0.51.0): `DartBody` is drawn along +x and tilted; a transparent `TipAnchor` square centred on the tip makes framer's bbox-centre transform origin the tip, so scale/rotate pivot there. Keep it as big as the dart.
- `LegDemo` + `legScript`: the demo leg's numbers are computed and pinned (`legScript.test.ts`); change the visits there, never type a score into the component. It runs only while intersecting; reduced motion shows `STILL_FRAME_INDEX`.
- Screens in `public/landing/*.webp` come from the screenshot run (`npx playwright test -c tools/screenshots`, its git-ignored `out/` folder), converted with `magick … -resize 1440x -quality 80`. Refresh them after a visible game-screen change.

## Website (Landing Page)

Static landing page at `website/` — separate Vite build (plain HTML + one CSS file, not React).
- **URL**: https://stateofthedart.celox.io
- **VPS path**: `/var/www/stateofthedart-landing`
- **Build**: `cd website && npm run build`
- **Deploy**: `rsync -az --delete website/dist/ celox:/var/www/stateofthedart-landing/` (`--delete` so removed images go too; the folder holds nothing but the build)
- Nginx config at `/etc/nginx/sites-available/stateofthedart.celox.io` with SSL via Let's Encrypt
- **Looks like the game (since 2026-11-23):** `website/src/styles.css` copies the dark token values from `src/styles/m3.css` (raspberry, rosé surfaces, gold) and the fonts from `public/fonts` (Bangers + Roboto Flex, self-hosted, no Google). Dark only, like the game's default. If the app's palette or fonts change, carry them over by hand.
- Hero = the at-the-oche card as plain HTML; its numbers must add up (501 − 360 in 6 darts = 141, average 180, route T20 T19 D12).
- Images in `website/public/shots/` are app screenshots (`npx playwright test -c tools/screenshots` → `magick … -resize 1440x -quality 80`). Refresh after a visible UI change. `website/public/images/og-image.jpg` is rendered from the hero (1200×630); bump its `?v=` when replaced.
- Free/premium wording must match `plan.*` in `de.json` — never "100 % kostenlos" again.

## README media (0.31.2)
- `npx playwright test -c tools/screenshots` captures the app (seeded backend, own config — not part of the E2E suite; vitest excludes `tools/screenshots/**`), `node tools/screenshots/compose.mjs` builds the mockups and the 1280×640 social preview into `docs/media/` (HTML device frames rendered by Chromium, pngquant). Raw captures stay in the git-ignored `tools/screenshots/out/`; the README uses `docs/media/` only.
- The GitHub social preview (`docs/media/social-preview.png`) has to be uploaded by hand: Settings → General → Social preview. There is no API for it.
- `lines_of_code` badge = `node scripts/count-loc.mjs` (non-blank, non-comment lines); `docsSync` fails if the badge overstates it or lags by more than 2k.
- Both READMEs must keep the same shields badge set (`docsSync`).

## Testing

### Unit / Integration (Vitest + React Testing Library)
- Specs in `src/tests/`. Setup `src/tests/setup.ts`. Count: see the README badge (pinned by `docsSync`). Server logic that needs a DB runs against the **real schema** on in-memory SQLite (`src/tests/server/matchStore.test.ts`).
- Vitest is configured to exclude `e2e/**` — Playwright owns that directory.

### E2E (Playwright)
- Specs in `e2e/`. **64 tests** currently:
  - `eight-players.spec.ts` — eight players: throwing order at setup, two-column wheel, and the whole field + hero + input on one screen at 390×844 in both themes; every card on screen at 1024, 1440 and 1920 (0.45.0)
  - `page-frame.spec.ts` — page titles and frames line up on nine pages (phone + desktop), back on the title line, no back on the navigation destinations; home sections end without a hole (700 + 1440 px); the four game setups on the page line, report buttons in header/rail, nothing fixed over the content, leaderboard chips in one row (0.43.0)
  - `redo.spec.ts` — undo three visits, redo them one by one (button, Ctrl+Shift+Z, Ctrl+Y) at phone and desktop size, reload keeps it; a different visit after an undo drops the way forward; the way forward survives a reload (and the correction label fits)
  - `avatars.spec.ts` — an emoji avatar (tab, skin tone, `em:` stored, lazy catalogue); a game-icons avatar is found by its German name, the picker closes, the list draws it, the path chunk loads once and never rides in an eager bundle, the value is stored
  - `correction.spec.ts` — a typed 60 stays out of the heatmap, a chip makes it exact, undo brings a typed visit back as "26 → …", an older visit is corrected from its pill, the stored heatmap never counts twice, reload keeps it all
  - `wheel.spec.ts` — the start wheel on phone and desktop: size, and the flapper rotation sampled every frame never exceeds 30°
  - `scoreboard.spec.ts` — a waiting scoreboard window picks up a new match, follows visits live (rows, active player, visit and 180 moments) and shows the match at once after a reload
  - `arena.spec.ts` — relay turn change (stamp on the thrower, hold ≥ 250 ms, aria-current at once, arrival); phone: input dock in reach, hero above it, stats sheet; hero swaps on the turn; 2 panes at 1024, 3 panes + board above the fold at 1440; no width cap at 2560; a 180 shows the hero moment without blocking input, a won leg its recap
  - `fast-play.spec.ts` — visits typed back to back without waiting land with the right player; a bust never shows a negative score; the leg overlay closes on a tap; checkout route on screen at 390×844; no player cards (fire canvas) mounted on phones; no endless animation under reduced motion; triple out chosen at setup checks out on a triple
  - `achievements-flow.spec.ts` — mid-leg toast closes on an outside tap; a numpad 141 checkout ends the leg; achievements go centre stage and stay until "Weiter"
  - `refresh.spec.ts` — four players: leg ranks 1/2/3/3, desktop column split, refresh mid-visit keeps scores, turn and entered darts; history, charts and live heatmap sections render
  - `heatmap.spec.ts` — the statistics heatmap at phone and desktop size: no overflow, bulls in the centre, a tapped bed is named
  - `online.spec.ts` — two browsers play an online match to the end; a reload mid-leg keeps the seat; a leg won by the non-starter pins the throw-off rule; rematch
  - `tournament.spec.ts` — create a tournament in the UI, enter a leg, reload, resume, confirm, reload: nothing is lost
  - `a11y.spec.ts` — axe-core on 21 screens (incl. `/scoreboard`) and four game modes in play, touch-target sizes, the live announcement, plus a cross-check
  - `contrast.spec.ts` — WCAG AA text contrast on twelve screens (incl. `/scoreboard`) in both themes, plus a cross-check that the tool catches a bad element
  - `layout.spec.ts` — a whole turn fits on one screen at phone and desktop size, no horizontal scroll
  - `game-flow.spec.ts` — full X01 round trip (start, score, pause & leave without reload, resume from the DB) and the one-tap rematch from the home screen
  - `smoke.spec.ts` — load redirect, asset-count regression guard, no-heavy-chunks-eager guard
  - `login-page.spec.ts` — form render, empty-submit validation, version footer
  - `auth.spec.ts` — real login against backend (200 + JWT), wrong password (401)
  - `main-menu.spec.ts` — post-login menu tiles, `/game?new=1` lazy-load smoke
- Runs against `vite preview` (:4173) **plus** an isolated backend (:3001) with its own SQLite DB at `server/data/e2e-test.db`. Both started by `playwright.config.ts` `webServer[]`.
- **⚠️ There is deliberately no `globalSetup`.** Playwright starts `webServer`
  **before** `globalSetup`, so both pieces of setup work are chained into the
  `webServer` commands themselves, where the ordering is guaranteed:
  1. Frontend: `VITE_API_URL=http://localhost:3001 npm run build && npm run preview`
     — the checked-in `.env` points at production, which would let test browsers
     hit the live API.
  2. Backend: `npx ts-node --transpile-only scripts/seed-test-user.ts && node dist/index.js`
     — the seed wipes the test DB and creates the verified test user **plus a
     tenant** (the auth middleware refuses any `/api/*` without one).
- **Do not move either step back into a setup hook.** Both were there and both
  failed in CI, invisibly, for the same reason. With the build in `globalSetup`,
  `vite preview` had no `dist/` to serve and the URL probe timed out after 60s.
  With the seed in `globalSetup`, the backend had **already opened** the database
  file that the seed then `unlink`s, so it kept reading the deleted inode, never
  saw the test user, and every login returned `401`. Neither reproduced locally,
  because a stale `dist/` and a previously-seeded `e2e-test.db` papered over
  both — delete both before trusting a local green run.
- Reusable helper: `e2e/helpers/login.ts` — `await login(page)` does the form-submit dance and waits for the 200 response.
- Workers are pinned to 1 — `vite preview` races under parallel load and the regression guards become flaky. Service workers are blocked (`serviceWorkers: 'block'`); the PWA SW would otherwise intercept requests and skew network assertions.
- Test fixtures + DB paths centralized in `e2e/fixtures.ts`.

### CI
- `.github/workflows/test.yml` — lint → Vitest (JUnit reporter) → build
- `.github/workflows/e2e.yml` — installs frontend + backend deps, builds backend, runs `npm run test:e2e`, uploads `playwright-report/` as artifact (7-day retention)
- `.github/workflows/version.yml` — manual trigger for version bumping

## Deployment

- **VPS**: `ssh root@69.62.121.168` (alias `celox`)
- **Frontend**: `/var/www/stateofthedart` (stateofthedart.com)
- **Backend**: `/var/www/stateofthedart-backend` (api.stateofthedart.com, port 3002)
- **PM2 Process**: `stateofthedart-backend`
- **DB**: `/var/www/stateofthedart-backend/data/state-of-the-dart.db`
- **Backups** (since 2026-09-26 — before that there were none besides deploy copies): cron `15 3 * * *` runs `backup-db.sh` (local, 7 days); the VPS-wide `/usr/local/sbin/vps-data-backup.sh` (homestack repo) takes the DB off-host as a named exception to its `/var/www` exclusion — if the DB path ever moves, update that script
- Deploy script creates a backup before PM2 restart
- **Frontend-only quick deploy** (when only the SPA changed, e.g. UI/audio fixes):
  ```bash
  npm run build && rsync -avz --delete dist/ celox:/var/www/stateofthedart/
  ```
  Avoids deploying uncommitted backend WIP that `scripts/deploy.sh` would pick up.

### nginx caching strategy (`/etc/nginx/sites-available/stateofthedart`)
- `/assets/*` (Vite hashed chunks/CSS) → `public, max-age=31536000, immutable` — safe forever, the hash IS the cache key.
- `/index.html` and SPA fallback `/` → `no-cache, no-store, must-revalidate` — browser always revalidates so deployed asset hashes are picked up.
- `/sw.js` + `workbox-*.js` → `no-cache` — SW updates propagate without delay.
- `= /manifest.webmanifest` → own location with `default_type application/manifest+json` (nginx's mime.types has no entry; it was served as `application/octet-stream`). Added 2026-09-26, backup in `/root/nginx-backups/`.
- Previously the config had three contradictory `Cache-Control` headers on assets and **none** on HTML, which caused 404 errors on stale chunk references after deploys.

See `docs/DEPLOYMENT_VPS.md` and `docs/ARCHITECTURE.md` for details.

## CI/CD

GitHub Actions in `.github/workflows/`:
- `test.yml` — Lint + Vitest + build on every push/PR to `main`/`master`/`develop`
- `e2e.yml` — Playwright suite against frontend preview + isolated backend; uploads HTML report as artifact
- `version.yml` — Manual trigger for version bumping

## Build & Performance

### Vite config (`vite.config.ts`)
- PWA via `vite-plugin-pwa` + Workbox
  - **Precache**: `**/*.{js,css,html,svg,png,jpg,jpeg,woff,woff2}` — **mp3 deliberately excluded** (~33 MB of audio would otherwise inflate SW install). Runtime cache handles audio with CacheFirst + 30-day TTL.
  - Runtime cache rules: fonts (1 year), audio (30 days, 500 entries), `/api/players` + `/api/matches` + `/api/settings` (NetworkFirst with short timeouts)
- Terser minification (`drop_console` toggle)
- Manual chunks: `react-vendor`, `charts`, `utils`, `icons`
- Bundle analyzer: `ANALYZE=true npm run build` → `dist/bundle-stats.html` (treemap; uses gzip + brotli sizes)

### Initial bundle baseline (post Sprint 1)
- Main `index-*.js`: **~147 KB gz** (was 198 KB before Sprint 1)
- Initial wire payload (JS + CSS): **~218 KB gz**
- These are guarded by E2E regression tests (`asset-count is bounded`, `no heavy lazy chunks load on the login page`). Don't undo them — re-introducing an eager `recharts` / `xlsx` / `jspdf` / `html2canvas` / `canvas-confetti` import will fail CI.

### Versioning
- Manually edit `"version"` in `package.json` (`npm run version:bump` is broken — ESM/CJS conflict)
- Display current version: `npm run version:show`
