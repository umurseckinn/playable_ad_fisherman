# Cursed Level QA Audit

Date: 2026-03-22

## Scope

This document is a code-level QA audit of all configured cursed levels in the current build.

What was checked:

- cursed level configuration in `client/src/game/GameEngine.ts`
- curse initialization and timer setup
- spawn modifiers
- catch / obstacle / hook-break / game-over flows
- render-only curses
- market / HUD curse effects in `client/src/pages/Game.tsx`
- level-complete achievement commit timing
- overstorage and continue interactions that can affect cursed runs

What was **not** checked:

- full manual playthrough of every cursed level on device
- frame-by-frame visual verification for every curse on a live build

This is therefore a **static runtime audit + build verification**, not a full manual QA pass.

## Build Verification

- `npm run check`: PASS
- `npm run build`: PASS

## Global Verification Points

- Cursed level config is present for levels `62, 63, 65, 66, 67, 69, 72, 73, 75, 76, 77, 79, 82, 83, 86, 87, 89, 92, 93, 95, 96, 97, 99` in `client/src/game/GameEngine.ts:225-270`.
- Curse initialization and timer priming are handled in `client/src/game/GameEngine.ts:474-485`.
- `one_chance` start state is forced to `maxHookAttempts = 1` and `hookAttempts = 1` in `client/src/game/GameEngine.ts:530-535`.
- Random curse start and rotation are handled in `client/src/game/GameEngine.ts:479-485` and `client/src/game/GameEngine.ts:1329-1338`.
- Countdown and final_2 capacity ticks are handled in `client/src/game/GameEngine.ts:1340-1351`.
- `time_bomb` inventory deletion loop is handled in `client/src/game/GameEngine.ts:1353-1360`.
- Overstorage sink is permanent until level reset or continue rescue in `client/src/game/GameEngine.ts:1420-1433`.
- Coral double-damage is handled in `client/src/game/GameEngine.ts:1819-1833`.
- Skeleton army spawn weighting is handled in `client/src/game/GameEngine.ts:2763-2768`.
- Spawn-time speed / weight / value / reverse-current modifiers are handled in `client/src/game/GameEngine.ts:2860-2880`.
- Fish escape and chain reaction are handled in `client/src/game/GameEngine.ts:3307-3362`.
- Blind spot, invisible fish, and dark matter render branches are handled in `client/src/game/GameEngine.ts:3971-3977` and `client/src/game/GameEngine.ts:4379-4412`.
- Reverse market sell / buy / market inventory display are handled in `client/src/pages/Game.tsx:1028-1039`, `client/src/pages/Game.tsx:1110-1115`, and `client/src/pages/Game.tsx:1232-1247`.
- Reverse weight HUD logic is handled in `client/src/pages/Game.tsx:1176-1188`.
- Level-complete achievements are now committed on next-level start, not on market entry, in `client/src/pages/Game.tsx:352-378` and `client/src/pages/Game.tsx:1144-1165`.

## Level-by-Level Result

Legend:

- `STATIC PASS`: code paths required for that cursed level are present and internally consistent in the current code
- `STATIC PASS / CAVEAT`: core runtime path is present, but there is a semantic or design caveat worth manual validation

| Level | Curse | Static result | Verified runtime paths | Notes |
| --- | --- | --- | --- | --- |
| 62 | `heavy_waters` | `STATIC PASS` | init, spawn weight, normal game-over, market unaffected | Spawned entities get `weight x1.5` via `GameEngine.ts:2867-2870`. |
| 63 | `fast_current` | `STATIC PASS` | init, spawn speed, normal game-over, market unaffected | Spawned entities get `speed x1.5` via `GameEngine.ts:2862-2865`. |
| 65 | `blind_spot` | `STATIC PASS` | init, render overlay, normal catch / obstacle / market flow | Top 40% water darkness overlay is applied in `GameEngine.ts:3971-3977`. |
| 66 | `reverse_current` | `STATIC PASS` | init, spawn direction mutation, normal market / game-over | 30% of spawns reverse direction via `GameEngine.ts:2877-2880`. |
| 67 | `double_damage` | `STATIC PASS` | init, coral hit, rod-break / game-over flow | Coral collision now removes 2 attempts in `GameEngine.ts:1825-1833`. |
| 69 | `economic_crisis` | `STATIC PASS` | init, spawn value reduction, sell flow | Spawn values are reduced to 70% in `GameEngine.ts:2872-2875`. |
| 72 | `chain_reaction` | `STATIC PASS` | init, catch path, nearby fish pull, storage impact | Nearby real fish are auto-added on catch in `GameEngine.ts:3353-3362`. |
| 73 | `invisible_fish` | `STATIC PASS` | init, render hide/reveal, normal catch / game-over | Hidden render now targets only real fish classes. |
| 75 | `countdown` | `STATIC PASS` | init timer, periodic capacity reduction, overstorage sink | Timer now resets correctly every 10s in `GameEngine.ts:1340-1351`. |
| 76 | `reverse_market` | `STATIC PASS` | market sell, market buy, market inventory display | Sell is halved, fuel/repair are multiplied by 1.5 in `Game.tsx:1028-1039` and `Game.tsx:1110-1115`. |
| 77 | `skeleton_army` | `STATIC PASS` | literal 80% skeleton roll, normal catch / game-over / market | When skeleton spawn is available, the curse now applies a literal `%80` skeleton roll before normal pool selection. |
| 79 | `random_curse` | `STATIC PASS` | random start curse, timed rotation, HUD live curse read | Rotates only inside the supported pool from `GameEngine.ts:3147-3155`, not across every curse ID. |
| 82 | `combo_1` | `STATIC PASS` | heavy_waters + fast_current spawn modifiers | Both speed and weight modifiers are active together via `GameEngine.ts:2862-2870`. |
| 83 | `combo_2` | `STATIC PASS` | economic_crisis + double_damage | Value reduction and coral double-damage are both wired. |
| 86 | `reverse_weight` | `STATIC PASS` | HUD storage inversion only | Gauge inversion is handled in `Game.tsx:1176-1188`; real storage logic remains unchanged. |
| 87 | `fish_escape` | `STATIC PASS` | catch path, combo reset, inventory skip | 30% escape branch is present in `GameEngine.ts:3307-3312`. |
| 89 | `combo_3` | `STATIC PASS` | heavy_waters + fast_current + economic_crisis | All three spawn modifiers are active together in `GameEngine.ts:2862-2875`. |
| 92 | `time_bomb` | `STATIC PASS` | periodic inventory deletion, storage recalc, sink interaction | Random inventory item is removed every 8s via `GameEngine.ts:1353-1360`. |
| 93 | `dark_matter` | `STATIC PASS` | render hide for obstacles, normal catch / market / game-over | Obstacle visuals are skipped in `GameEngine.ts:4393-4397`. |
| 95 | `final_1` | `STATIC PASS` | invisible_fish + skeleton_army + double_damage | Coral double damage, literal `%80` skeleton roll, and fish-only invisibility are all wired. |
| 96 | `final_2` | `STATIC PASS` | countdown + fast_current + chain_reaction | Timer, speed boost, and nearby-fish pull are all active together. |
| 97 | `final_3` | `STATIC PASS` | reverse_market + fish_escape | Catch escape, sell reduction, buy inflation, and market inventory display all match this curse. |
| 99 | `one_chance` | `STATIC PASS` | single hook durability, normal rod-break game-over | Level starts with one hook heart; only standard break conditions end the run. |

## Residual Risks

No new hard caveat remains in the three areas that previously needed follow-up:

- `invisible_fish` now targets only real fish classes
- `skeleton_army` now uses a literal `%80` skeleton roll
- `one_chance` now behaves as a single hook-durability curse

Remaining risk is now mostly manual gameplay feel, not code-path correctness.

## Overall Conclusion

### Current status

After the recent curse fixes, I do **not** see a remaining hard runtime break in the configured cursed-level flow for:

- level initialization
- timed curse loops
- spawn modifiers
- obstacle damage
- rod/storage game-over entry
- market pricing
- next-level achievement commit timing

### Remaining risk level

The remaining risks are mostly **manual balance / feel validation**, not obvious broken branches:

- whether literal `%80` skeleton pressure feels right in Level 77 and Level 95
- whether fish-only invisibility reveal radius feels fair in live play
- whether Level 99's single-hook-durability tension feels tuned correctly with continue systems

### Confidence statement

Confidence after this audit: **high for code-path consistency**, **medium for gameplay-perfectness**.

To move confidence from medium to very high, the next step should be a manual device checklist run for each cursed level:

1. start level
2. normal cast
3. obstacle hit
4. empty return
5. continue flow
6. market flow
7. set sail to next level
8. verify achievement timing
