# Tide Courier 潮汐驿站

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/potarolling/tide-courier/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/potarolling/tide-courier/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

A complete, original open-world courier game that plays offline in a desktop
browser from its own static files. No network requests, no dependencies, no
build step: open `game/index.html` (or serve this folder) and play.

Built for the make.fun bounty "Make the best open world game"
(https://make.fun/bounty/best-open-world-game-20261224-0000, $175 USDC,
50 places paid, entries close 2026-12-27 00:00 UTC / 08:00 Beijing).

## How to play

You are the new courier of a procedural archipelago, with your orange tabby
团团 trotting at your heels. Follow the 6-chapter story chain （站长阿潮、
灯婆婆、珊珊、松子、阿钟）, take free deliveries between the five landmarks,
and live the island life in between: fish from the piers, harvest the farm
plots, dig up buried treasure, and watch villagers stroll the paths while
the tide rises and falls — low paths flood at high tide, wading is slow,
and tidal currents push you when you're in the water. Deliver 3 parcels to
earn a sailboat and cross the open sea.

- **WASD / arrow keys / hold mouse / touch joystick** — move
- **E** (or 互动 button) — take a parcel / deliver it / advance dialogue
- **F** (or E / 互动） — 🎣 fish at a pier · ✨ harvest ripe crops · ✕ dig treasure
- **SPACE** (or ⛵ button) — board / land the sailboat (after unlocking it)
- **B** at the Tide Post — open the shop; **1/2/3** buy upgrades
- **H** — achievements panel; **M** — mute

## Gameplay systems

- **Story quest chain**: 6 linked deliveries with NPC dialogue, introducing
  each parcel type; afterwards endless free deliveries
- **Parcel types**: 📦 normal · ⏰ timed (countdown, overtime halves pay,
  1.8× reward) · 🍶 fragile (integrity drops when wading or running
  aground; pay scales with condition, 1.6×) · 🏋️ heavy (slows you, 1.5×)
- **Backpack**: carry multiple parcels at once after upgrading; each shows
  as a task card + golden route + minimap marker
- **Shop** (at the post): 🥾疾风靴 land speed, ⛵顺风帆 boat speed,
  🎒大背包 capacity — 3 levels each, bought with delivery coins
- **Guidance**: one-line objective (① pick up → ② deliver), golden route,
  beacon pillar over the goal, and an off-screen edge arrow with distance
- **Delivery streaks**: chained deliveries within 90 s earn a growing
  🔥 bonus (up to +30 coins) with floater + confetti feedback
- **Shoreline shells**: 72 collectible shells sparkle along the beaches;
  walk over one for +4 coins, every 10 shells pays a +25 bonus
- **Fishing**: a signed pier at every landmark — cast with F, watch the
  bobber, reel in on the ❗ bite cue; 4 fish species worth 12–120 coins
  (golden koi!), rain showers make fish bite faster
- **Farming**: 45 crop spots across 5 fenced plots (pumpkins / wheat /
  berries) ripen over time, sparkle when ready, and regrow after harvest
- **Buried treasure**: 6 sparkling ✕ mounds hidden across the archipelago
  (marked on the minimap), each hiding a 90–180 coin chest
- **A living island**: pet cat 团团 follows you everywhere (and rides the
  boat), 3 named villagers stroll the paths with baskets, chickens peck in
  the farmyards, ducks and beach crabs wander, fish leap and dolphins arc
  in open water, sky lanterns rise at dusk, and weather cycles through
  sun-showers and rainbows
- **Achievements**: 9 unlockable badges with toast + confetti (press H)
- **Tide simulation**: ~84 s cycle, flood warnings, tidal currents that push
  swimmers and boats, exposed mudflats at low tide
- **Sound**: own WebAudio synth (pickup/deliver/coin/buy/sail/bell), no assets

## Graphics

Warm pixel-art farming-town look (original procedural art, no assets):
everything is drawn as snapped pixel blocks and string-map sprites.

- **Pixel terrain tiles**: checkerboard-mown grass in warm greens, dirt
  paths with stepping stones linking the five landmarks, tilled farm plots
  with crop rows (pumpkins, wheat, berries) inside wooden fences, sandy
  shores with shells, discrete teal depth bands with pixel foam and sparkle
- **Pixel cottages**: stepped shingle roofs (terracotta / plum / moss /
  slate), chimneys with drifting pixel smoke, plank walls, stone
  foundations, shuttered windows with flower boxes that glow warm at night,
  hanging signs with pixel emblems, lantern posts, market awning + lantern
  string, mailbox and parcel stack, woodpile, swinging pixel bell, and a
  striped pixel lighthouse with rotating beam and keeper's shed
- **Big-headed pixel folk**: sprite-map courier (straw hat) and five NPCs
  with distinct hair/skin/outfits, two-frame walk cycle, blush cheeks,
  parchment name plates and speech bubbles; pixel sailboat with stepped
  sail, patch, flag and stern lantern
- **Parchment-and-wood HUD**: wooden-framed parchment panels, monospace
  type, segmented tide gauge, quest cards, minimap, dialogue / shop /
  achievements; touch joystick and buttons restyled to match, HUD scales
  down on phone screens
- **Day/night cycle** (~4 min): dawn/dusk warm wash, cozy night with lit
  windows, lanterns, fireflies, pixel stars and crescent moon; festival
  lantern strings over the post and market yards, sky lanterns at dusk,
  drifting petals by day, rain streaks and a rainbow after showers,
  and a parchment title splash on arrival
- ~850 pixel trees (round canopies with fruit, stepped pines), pixel rocks,
  flowers, reeds, birds, daytime butterflies, animated foam lace along the
  waterline, blocky cloud shadows, pixel confetti particles, smooth
  acceleration with kicked-up dust and a gentle delivery screen-shake
- Terrain is pre-rendered to an offscreen tile layer repainted only as the
  tide moves, so each frame stays fast

## World

- Procedurally generated archipelago (seeded value noise, 2600×2600)
- 5 named landmarks: Tide Post 驿站， Lantern Lighthouse 灯塔，
  Coral Market 珊瑚集市， Whispering Pines 松林， Sunken Bell 沉钟湾

## Source layout

- `game/index.html` — page shell; loads the classic scripts below in order
- `game/src/world.js` — seeded archipelago, landmarks, NPCs, story, state
- `game/src/quests.js` — parcel types, deliveries, shop, achievements, sound
- `game/src/input.js` — keyboard, mouse steering, touch joystick/buttons
- `game/src/sim.js` — movement, tide/day cycles, currents, particles, camera
- `game/src/render.js` — pixel terrain/paths/farms, cottages, sprite folk, boat, light
- `game/src/hud.js` — parchment HUD: status, tide gauge, quest cards, minimap, panels
- `game/src/shots.js` — screenshot scenes behind `?shot=cover|village|sail|night`
- `game/src/main.js` — boot and test hooks
- `main.ts` — make.fun entry program: copies `game/` + `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
  (kit copy, unchanged). Locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`
- `serve.ts` — local static server (`node serve.ts`, http://localhost:8080)
- `screenshots/` — 4 real renders (1280×800 JPEG), first is the cover;
  `shots.json` lists the `?shot=` scene behind each

## Verification

- `node --check` passes for every `game/src/*.js`
- Headless Chrome (chrome-headless-shell) play-test: all 6 story quests
  (normal/timed/fragile/heavy), boat unlock + boarding in deep water, shop
  purchases, multi-parcel capacity, fishing cast/bite/reel, crop harvest,
  treasure dig, achievements — all passed, 0 page errors, ~50 fps in
  software rendering; phone-viewport (390×844 and 390×500, touch) layout
  checked with joystick/buttons visible and no HUD overlap
- `MAKEFUN_OUTPUT_DIR=out node main.ts` builds `dossier.json` (787 KB)
  with no refusal; screenshots are under the 256 KB cap each

## Submission checklist (make.fun deliverables)

- [x] Playable game as static files under `game/`, offline, keyboard + mouse
      (+ touch), no network request
- [x] `main.ts` (Node 22) at repo root; `vendor/makefun-game.ts` unchanged
- [x] 4 real screenshots under `screenshots/` (post cottage, farm, cat &
      rainbow / market dusk with sky lanterns / sailing with dolphins /
      lighthouse night)
- [x] OSI-approved license (`LICENSE`, MIT)
- [x] Public GitHub repository owned by the entrant, created after the
      bounty opened (2026-12-24 00:00 UTC): potarolling/tide-courier
- [ ] AI coding-agent transcripts bundled via the kit CLI at submit time
- [ ] Solana wallet for USDC payout (owner's Phantom wallet, address on
      file with the entrant); entry submitted via the kit CLI
      (max 10 submissions/day, 20 total; last one before deadline is final)

## License

MIT — see `LICENSE`.
