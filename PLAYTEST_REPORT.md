# ClickIt - Full Playtest Report

**Date:** 2026-12-16
**Build:** game.js (204 KB) / dinos.js (118 KB) / style.css (71 KB), served locally
**Run type:** Start-to-finish progression run in Chromium (desktop), fresh save
**Content scope:** 109 icons, 31 themes, 36 achievements (95 max medals), 42 Teenies, 62 Dinos, Shop, Bazaar, Garden, Outpost

---

## 1. Method

- Played from a clean save (localStorage cleared) and went through every progression layer in order:
  start -> shop/prestige -> bazaar -> teenies -> chosen -> garden -> pre-outpost -> outpost/dinos -> endgame -> full reset.
- Early game (first ~3,700 clicks to the first prestige) was played **honestly** with real clicks.
- Later phases were played honestly until a grind became non-observational (hours of repeating the same click),
  then the grind was skipped **only after estimating it** (clicks / time / currency), using `dev.set` for currencies or
  the documented `dev.stage` presets. Everything UI-side (purchases, unlocks, dialogs, resets) was still done through
  the real interface.
- Auto-clicker and counters were left running as a player would.
- One environment note: the in-app browser can send trusted clicks to elements exposed as controls, but the medal
  images are plain `<img>` elements with no accessible ref, so **medal clicking could not be exercised end-to-end**
  (see section 7).

---

## 2. Run log & grind estimates

Click power = `1 + clickMilestones reached`; first Auto at 10,000 count (0.5/s, icon clicks only).

| Milestone | Clicks needed (no upgrades) | Est. time @ 4-6 clicks/s | Played |
|---|---|---|---|
| 1,000 (first power-up) | 1,000 | 3-4 min | honest |
| 5,000 (icon clicks unlock) | 2,284 | 6-10 min | honest |
| 10,000 (Auto unlocks) | 2,925 | 8-12 min | honest |
| 20,000 (first prestige coin) | ~3,700 | 10-15 min | honest |

**Shop phase.** All shop coin tracks total **174 coins**, plus **40 coins** for the 10 shards to open the Bazaar.
Coins = floor(count / 20,000) per prestige, and every upgrade shortens the next run, so this is *compounding*,
not linear: roughly 40-80 prestige runs for a human, i.e. **a few hours**, not days.
Skipped with `dev.set({ coins: 214 })`; every purchase was then made through the shop UI (price scaling confirmed:
1c -> 5c per track, then the shard exchange at 4c -> 1 shard).

**Bazaar -> Teenies.** Teenies need 3 magic keys: 1 from all 36 achievements (95 medals), 1 bought in the Shop
(1,000 coins), 1 in the Bazaar (200 shards) - plus the shard-priced Bazaar upgrades. That is a long shard/coin loop.
Skipped with `dev.stage("teenies")` (500K count, 5K shards, 100K coins, 10 Teenies).

**Teenies phase.** Requirements for the 25 remaining normal Teenies are things like
"5,000 Increase clicks", "25,000 Increase clicks", "every medal 5,000 times", "click icon X 500-5,000 times",
"50 different icons 50 times each". A rough sum is **tens of thousands of targeted clicks** (multi-hour),
with the 3 medal images clicked thousands of times each. Skipped with `dev.stage("chosen")`.

**Chosen -> Garden.** The Watcher (7th chosen Teeny) opens the Garden. Each begin-again grants one chosen Teeny;
the Backteeny (5 clicks) is the pre-Garden begin-again. Skipped with `dev.stage("garden")`.

**Garden.** Sparks are earned by clicking Teenies (1 + Teeny spark yield, x5 with luck). Spark-priced garden
items sum to roughly **77,000 sparks** (auto, speed, luck, shard, boosts, the 50,000-spark Key), and the
medal-priced tracks (afk count/coins + teeny clicks) need **~180,000 lifetime medals**. With teeny automation
and upgrades the spark side converges to ~1-2 h; the medal side is the concern in section 4.1.
Skipped with `dev.stage("pre-outpost")` after testing purchases, spark collection and automation by hand.

**Outpost/Dinos.** After the Key (50K sparks + 50K shards, resets the medal pool to 0), eggs cost medals
(5,000, then 10,000, ...), battles cost 50 sparks and award medals/sparks/trophies. Tested by injecting
20,000 medals (about 53 begin-again rewards at 95/run) and fighting a real battle.

**Endgame + reset.** Verified with `dev.stage("endgame")`, then a reload, then a full "Reset game" from the UI.

---

## 3. Strengths

- **Zero runtime crashes** across a very long session and every subsystem: no console errors except one transient
  asset `ERR_CONNECTION_RESET` from the local test server (not the game).
- **Reward cadence early on is excellent**: new icon every 250-500 clicks, click power every 1,000, themes sprinkled
  in, Auto at 10K - the first 15 minutes always have a next thing.
- **Depth without gating**: teeny effects (double chance, auto, coin gain), chosen Teenies that *rewrite the loop*
  (keep icons, keep upgrades, double clicks, keep achievements), garden/outpost tracks, and a whole dino
  battle mini-game with rarities, ranks, trophies, rerolls and temporary buffs.
- **Persistence is solid**: reloads restored count, currencies, theme, 62 dinos, toggles, exactly.
- **Dev tooling is genuinely good**: `dev.stage/save/load/set` made this playtest possible; presets cover every phase.
- **Accessibility effort is visible**: aria-expanded on panels, role=dialog modals, aria-live notifications,
  reduced ambiguity via labels. Number formatting (1.92M) with a toggle to full numbers is a nice touch.
- **The Chosen/Watcher idea** - having late teenies remove UI (achievements) and reorganize the chrome - is a
  memorable design hook.
- Theme system (31 themes) applies instantly and persists; special themes tied to milestones feel rewarding.

---

## 4. Issues

### 4.1 High: Medal economy is a bottleneck / the Medal exchange is unreachable
- Garden tracks `afkCount`, `afkCoins` and `teenyClicks` cost **~180,000 lifetime medals** before the Outpost Key can be bought.
- Pre-Outpost medal income is: achievements (~95, one-time per cycle), begin-again rewards (0 without Zibzob;
  95 with Zibzob), the hourly Golden Chest and 2-hourly Cowboy Hat, plus whatever the save carries in.
- The designed bridge - exchanging 100 sparks for 10,000 medals - exists (`convertSparksToMedals`, `addMedalExchange`) but
  **`addMedalExchange()` is never called from any panel** (dead code), so players cannot reach it.
- **Result:** the Garden's medal costs look effectively unfundable at the intended time. Either wire the exchange into the
  Garden/Outpost UI, or lower the medal costs / add a pre-Outpost medal source.
- *Note:* if I'm missing an income source, the fix is just documentation - but I traced every `lifetimeMedals` write and found none.

### 4.2 Medium: Playtest preset "chosen" can never unlock the Garden
- The preset sets `beginAgainCount = 7` but not the chosen Teenies.
- Begin-again from 7 takes the "fast path" (`beginAgainCount >= 7`), which never grants chosen Teenies,
  so The Watcher (needed for the Garden) can never be acquired from this preset.
- In a real save the chosen Teenies would already be owned, so this is a preset-only papercut - but it makes the preset
  misleading. Consider seeding chosen Teenies 36-42 into `teenyUnlocked` for that stage.

### 4.3 Low: "Garden unlocked" announcement survives a full reset
- `gardenUnlockedAnnounced` is not in the key list cleared by `resetEntireGame()`, so after "Reset game" the
  "The Watcher is awake. The Garden is now open." message will never show again on the fresh save.
- Verified: after the UI reset, `localStorage.gardenUnlockedAnnounced === "true"`.

### 4.4 Low: Reset button before the first prestige is a destructive action with no hint
- At count < 20,000 the Reset button opens "Delete all progress and start over?" directly. There is no hint that
  prestiging unlocks at 20,000 (e.g. "Reset (prestige at 20K)"). A player at 10K may think Reset = prestige and
  get scared or wipe by accident (there is a confirm step, which is good).

### 4.5 Low: Auto feels weak right when it unlocks
- At 10K, Auto (0.5/s) clicks **icons** only, worth ~1 point each, while Increase is already +11.
  It becomes useful later with icon bonuses, but the first experience is "my new Auto does nothing".
  Consider letting early Auto also click Increase, or surfacing a tooltip explaining it feeds icon upgrades.

### 4.6 Low: Backteeny streak toast is static
- Every click shows "Click 5 times to begin again." with no remaining count (5, 4, 3...). A countdown would
  communicate progress much better.

### 4.7 Low: Begin-again confirmation lacks consequences
- The pre-Garden dialog just asks "Are you sure you want to begin again?" - it doesn't list what is kept/lost.
  (The Garden version does show the medal reward, which is better.)

### 4.8 Low: Dino battle log appeared empty
- The log panel showed only the word "Log" before and after a battle; the result text lived in the main body.
  Either the log toggle isn't rendering entries or entries are hidden by default.

### 4.9 Trivia / code hygiene
- `resetEntireGame()` key list contains duplicates (`unlockedThemeNames` twice, `prestigeUpgrades` twice).
- `<title>Document</title>` on both `index.html` and `game.html` - the browser tab shows "Document".
- One transient asset load failure (server hiccup), not reproducible.

---

## 5. General feedback / notes

- The core loop works and feels like a complete game: click -> power -> prestige -> expand -> automate -> reset with
  meta-progression. The "begin again" twist (chosen Teenies rewriting rules) gives it identity beyond a standard clicker.
- Pacing curve is healthy early (constant unlocks) and turns into a proper idle-game plateau mid-run, where Auto and
  the Teenies must carry it. The bottlenecks are currency-gated, which is normal for the genre, but the medal one (4.1) is sharp.
- Number formatting is consistent and readable; the short/full toggle is a great detail.
- The game is asset-heavy (100+ SVGs) but loads fast locally.
- No audio was observed (nothing in the code paths I exercised) - if sound is planned, that's a gap for a clicker.
- Mobile/touch layout was not assessed in this run.

---

## 6. Suggestions

1. Wire `addMedalExchange()` into the Garden (or earlier) and/or rebalance garden medal costs (4.1).
2. Show a "prestige at 20K" affordance on the Reset button before the first prestige (4.4).
3. Make Auto click Increase too until icon upgrades take over, or explain its role in a tooltip (4.5).
4. Countdown in the Backteeny toast and a consequences list in the begin-again dialog (4.6, 4.7).
3. Make the medal images real buttons (`<button role=...>` with the image inside) so they are keyboard/screen-reader
   accessible - they are clicked thousands of times for Teeny requirements.
4. Fix the "chosen" preset to include chosen Teenies (4.2), and add `gardenUnlockedAnnounced` to the reset list (4.3).
5. Fill the dino battle log, and consider showing enemy HP before the fight starts (currently only ATK is visible).
6. Set a real `<title>` on both pages.

---

## 7. Coverage limits

- **Medal clicks**: the medal `<img>` has no accessible ref, so my tooling could not perform a real (trusted) click on it.
  The code path (`isTrusted`-gated increment -> achievements -> teeny progress) was verified by reading, and achievements
  did unlock from other events during the run. Recommend a human retest of the medal-click grind.
- Human pacing, long idle sessions, mobile layout, and multi-day persistence were not tested.
- Balance estimates are compounding approximations (upgrades accelerate income), not linear extrapolations.
