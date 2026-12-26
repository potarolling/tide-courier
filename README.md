# Tide Courier 潮汐驿站

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/potarolling/tide-courier/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/potarolling/tide-courier/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

![Tide Courier 潮汐驿站 — shard guardian at the Tide Post](screenshots/1-cover.jpg)

**Every parcel arrives incomplete.** Defeat the shard guardian waiting near
the destination, piece the parcel back together, then deliver it — across a
living tidal archipelago where the tide floods the low paths, pushes your
boat, and decides how fast you sail.

- **7-chapter story** (10 linked deliveries) to a lantern-festival finale,
  five islanders with affinity hearts and 3-act side stories, random
  encounters, and your cat 团团 trotting at your heels
- **A real open world**: sail between five landmarks, fish, farm, cook,
  dig up treasure, collect shoreline shells, upgrade at the post shop
- **Night falls for real**: deeper dusk, stars and a crescent moon, fireflies,
  path lanterns, a glowing night market, villagers heading home to sleep,
  团团's eyes shining in the dark — and night deliveries pay **+25%**
- **Angry guardians, enterable houses**: at low HP (sooner at night) the boss
  **enrages** — faster charges, harder hits. Duck inside any landmark
  (**G** / 进屋 button) to rest, heal, shop and chat in safety until it tires
- **Zero friction**: plays offline from its own static files — no network
  requests, no dependencies, no build step. Open `game/index.html` and play

`接单 take parcel → 打守卫 beat guardian → 拼残片 piece it together → 交付 deliver → 升级 upgrade → 再接一单`

Built for the make.fun bounty "Make the best open world game"
(https://make.fun/bounty/best-open-world-game-20261224-0000, $175 USDC,
50 places paid, entries close 2026-12-27 00:00 UTC / 08:00 Beijing).

## How to play

You are the new courier of a procedural archipelago, with your orange tabby
团团 trotting at your heels. Follow the 7-chapter story chain （站长阿潮、
灯婆婆、珊珊、松子、阿钟） to its lantern-festival finale — carry the lamp
oil, a hundred paper lanterns, and one letter with no addressee, *"for the
next one willing to wait for the tide."* Take free deliveries between the
five landmarks and live the island life in between: fish from the piers,
harvest the farm plots, cook island dishes at the campfire pots, befriend
the islanders, dig up buried treasure, and celebrate the Tide Lantern
Festival with fireworks while the tide rises and falls — low paths flood at
high tide, wading is slow, and tidal currents push you when you're in the
water. Deliver 3 parcels to earn a sailboat and cross the open sea.
*The tide goes out. The letter still arrives.*

- **WASD / arrow keys / hold mouse / touch joystick** — move
- **E** (or 互动 button) — take a parcel / deliver it / advance dialogue
- **F** (or E / 互动） — fish at a pier, harvest ripe crops, dig treasure at ✕
- **C** (or E at a campfire pot) — cook with gathered ingredients
- **J / K** (or 攻击 button) — attack minions and the shard-guardian boss
- **SPACE** (or 上船 button) — board / land the sailboat (after unlocking it)
- **B** at the Tide Post — open the shop; **1/2/3** buy upgrades
- **G** (or 进屋 button) — enter / leave buildings (rest, heal, shop, hide from an enraged boss)
- **H** — achievements panel; **M** — mute

## Gameplay systems

- **Story quest chain**: 7 chapters / 10 linked deliveries with NPC dialogue
 (finale 《潮汐灯会前夜》: lamp oil, 100 fragile paper lanterns, pine-resin
 candles, and a timed nameless letter, +200 coin finale reward and a
 festival eruption); afterwards endless free deliveries. Five villagers
 rotate warm side dialogue as you pass
- **Parcel types**: normal · timed (countdown, overtime halves pay,
 1.8× reward), fragile (integrity drops when wading or running
 aground; pay scales with condition, 1.6×), heavy (slows you, 1.5×),
 shard parcels (2.2×)
- **Incomplete parcels & shard guardians**: *every* parcel — all 7 story
 chapters and free deliveries alike — arrives incomplete (a lamp-oil pot
 missing its spout, an envelope missing its stamp, 99 lanterns missing
 one). One of four guardian bosses （海螺守卫 conch, 潮汐巨蟹 crab,
 海鸥盗团长 gull captain, 水母女王 jelly queen; finale: 潮汐巨蟹·老钳，
 who has guarded an undelivered letter for 30 years) waits near the
 destination carrying the missing pieces; delivery is refused until you
 defeat it (telegraphed charge attack, segmented boss HP bar) and piece
 the parcel back together. At 1 HP guardians beg for mercy — hear them
 out for the 以德服蟹 achievement. Crab / gull / jelly minions roam the
 routes. You have 5 hearts and never truly die: 团团 drags you home.
- **Backpack**: carry multiple parcels at once after upgrading; each shows
 as a task card + golden route + minimap marker
- **Shop** (at the post): 疾风靴 land speed, 顺风帆 boat speed,
 大背包 capacity — 3 levels each, bought with delivery coins
- **Guidance**: one-line objective (① pick up → ② deliver), golden route,
 beacon pillar over the goal, and an off-screen edge arrow with distance
- **Delivery streaks**: chained deliveries within 90 s earn a growing
 bonus (up to +30 coins) with floater + confetti feedback
- **Shoreline shells**: 72 collectible shells sparkle along the beaches;
 walk over one for +4 coins, every 10 shells pays a +25 bonus
- **Fishing**: a signed pier at every landmark — cast with F, watch the
 bobber, reel in on the bite cue; 4 fish species worth 12–120 coins
 (golden koi!), rain showers make fish bite faster
- **Farming**: 45 crop spots across 5 fenced plots (pumpkins / wheat /
 berries) ripen over time, sparkle when ready, and regrow after harvest
- **Buried treasure**: 6 sparkling ✕ mounds hidden across the archipelago
 (marked on the minimap), each hiding a 90–180 coin chest
- **Cooking**: fishing and harvesting fill an ingredient bag (fish / pumpkin / wheat / berry);
 campfire pots at the post and market cook 海鲜粥 (speed +25% for 60 s),
 南瓜派 (sell for 85 coins) and 浆果茶 (timed deadlines +25 s, faster bites)
- **NPC affinity**: every delivery earns a heart with that islander
 (shown on their name plate); at 3 hearts they tip +10% on every delivery
- **Tide Lantern Festival**: periodic festival at Coral Market — pixel
 fireworks, sky lanterns, wish toasts, and +50% pay on market deliveries
- **A living island**: pet cat 团团 follows you everywhere (rides the boat,
 and brings you a shell worth +15 coins every third delivery), 3 named villagers stroll the paths with baskets, chickens peck in
 the farmyards, ducks and beach crabs wander, fish leap and dolphins arc
 in open water, sky lanterns rise at dusk, and weather cycles through
 sun-showers, rainbows and gusting wind that pushes you and your boat
- **Random encounters & islander stories**: drift bottles, gull airdrops,
 团团's secret stash and prey, bell echoes, rainbow-end treasure, a
 mysterious merchant and a nine-tailed fox's letter during the festival;
 each islander has a 3-act side story （阿潮《葱与花》, 灯婆婆《灯油与旧信》,
 珊珊《砍价女王的软肋》, 松子《松果银行》, 阿钟《不会游泳的守钟人》)
 unlocked by affinity hearts, with permanent perks
- **Delivery grade stamps**: every delivery is graded S/A/B/C on speed vs
  par, parcel condition and punctuality — S pays +15%, A +8%, with a big
  grade-stamp floater; first delivery to each landmark collects its
  postmark in the island stamp book (all five: +150 coins)
- **Achievements**: 21 unlockable badges with toast + confetti (press H),
  including S-grade courier and the full stamp book
- **Tide simulation**: ~84 s cycle with a live tide forecast in the HUD
  (seconds to high/low water), flood warnings, tidal currents that push
 swimmers and boats, exposed mudflats at low tide, and sailing speed that
 rises with the tide (high tide is fast water, low tide is slow shallows)
- **Sound**: own WebAudio synth (pickup/deliver/coin/buy/sail/bell), no assets

## Graphics

Warm pixel-art farming-town look (original procedural art, no assets):
everything is drawn as snapped pixel blocks and string-map sprites, all
from one 32-colour master palette (warm light, cool shadow, one reward
gold) so the whole island reads as a single brush.

- **Pixel terrain**: large soft colour-blob grass (no checkerboard),
 dirt paths with stepping stones linking the five landmarks, tilled farm
 plots with crop rows (pumpkins, wheat, berries) inside wooden fences,
 sandy shores with shells, teal depth bands with foam lace and horizontal
 wave dashes; quiet zones keep the focal subjects readable
- **Pixel cottages**: 3/4-view boxes with shaded side walls and two roof
 slopes (terracotta / plum / moss / slate), chimneys with drifting pixel
 smoke, plank walls, stone foundations, shuttered windows with flower
 boxes that glow warm at night, hanging signs with the landmark's first
 character, lantern posts, market awning + lantern string, mailbox and
 parcel stack, woodpile, swinging pixel bell, and a cylinder-shaded
 striped lighthouse with rotating beam and keeper's shed
- **Big-headed pixel folk**: outlined 16×22 sprite-map courier (straw
 hat, teal coat, satchel) and five NPCs with distinct silhouettes
 (bald bearded postmaster with apron, hunched granny with cane and bun,
 long-haired merchant with coral clip, pinecone-hat forester, diver with
 goggles), blinking, breathing, two-frame walk cycle, blush cheeks,
 wooden name plates with pixel hearts; round outlined tabby 团团，
 stepped-ellipse bosses (tiered crab shell, spiral conch, bandana gull
 captain, translucent jelly queen) and a pixel sailboat
- **Designed wooden-sign UI**: cut-corner wood-grain panels with brass
 nails and hanging title signs, parchment insets, a full original 16×16
 pixel-icon set (hearts, coins, parcels, shards, tide, lanterns — zero
 emoji anywhere), two-line quest card with type badge and shard pips,
 segmented tide trough, boss bar, minimap, dialogue / shop / cooking /
 two-column achievements; wooden touch buttons and joystick on phones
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
- Logic play-test (Node, stub DOM/Canvas): story quest accepted
 incomplete, delivery refused, shard guardian defeated in combat,
 fragment merged, delivery paid; random encounter triggers, islander
 side story advances, shop purchase, cooking, 17 achievements:
 14 checks passed, 0 failures (v8); v9 adds 9 targeted checks (first-quest
 guidance, live-boss protection on multi-parcel rolls, tide sailing speed,
 pet-bond shell bonus) — all passed; v11 adds 10 targeted checks
 (S/A/B/C grade stamps by speed/condition/punctuality, postmark stamp
 book +150 on the fifth landmark, 19 achievements) — 10 passed, 0 failed
- Screenshots are real renders of the game's own code (1280×800 JPEG,
 137–177 KB each, under the 256 KB cap), visually checked at full size
 and as 320×200 thumbnails; phone viewport (390×844) layout checked
 with compact HUD, joystick and wooden touch buttons
- `MAKEFUN_OUTPUT_DIR=out node main.ts` builds `dossier.json` (~1.1 MB)
 with no refusal

## Submission checklist (make.fun deliverables)

- [x] Playable game as static files under `game/`, offline, keyboard + mouse
 (+ touch), no network request
- [x] `main.ts` (Node 22) at repo root; `vendor/makefun-game.ts` unchanged
- [x] 4 real screenshots under `screenshots/` (post cottage with shard
 guardian / market lantern festival boss fight / sailing with dolphins /
 lighthouse festival night)
- [x] OSI-approved license (`LICENSE`, MIT)
- [x] Public GitHub repository owned by the entrant, created after the
 bounty opened (2026-12-24 00:00 UTC): potarolling/tide-courier
- [x] AI coding-agent transcripts bundled via the kit CLI at submit time
- [x] Solana wallet for USDC payout (owner's Phantom wallet, payout pin
 registered via delegation); entry submitted via the kit CLI
 (max 10 submissions/day, 20 total; last one before deadline is final)

## License

MIT — see `LICENSE`.
