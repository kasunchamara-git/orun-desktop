# Orun · The Debt of Rain

**Highroads · Desktop Web 0.8.0**

A player guide, design comparison and technical reference for the local desktop edition. Three.js r180, WebGL2, mouse and keyboard. This edition runs on your machine and has no hosting requirement.

![Opening shrine in daylight](Preview/Highroads.jpg)

[Getting started](#first-launch) · [First climb](#first-climb) · [Combat](#combat-rhythm) · [Bosses](#the-ten-seals) · [World](#landmark-and-summit-directory) · [Characters](#character-and-weapon-handoff) · [Validation](#reproduce-the-checks)

The bells returned rain after seven years of drought. They also took the gestures people use to earn a living. A potter forgets the cup, a teacher forgets how to tie a cord, and Ila starts weaving lost skills into cloth. As Kesara, travel from Loom Village to the Crown Sluice. Bring a sword. Remember how your sister knocks.

The route, existing terrain grid, 12 fitted fighters, eight fallback rigs and save keys continue from desktop 0.7. This update changes how the land looks, how Kesara moves and how a fight starts, connects and ends. It adds two guide roles and ten separate modelling references. The full local install also generates its own paving library.

## First launch

Open the folder containing package.json in Antigravity. Select **Terminal → New Terminal → Command Prompt**. Use Node 24 LTS or a recent release supporting the project’s Node 22.15+ baseline. The game uses local modules and needs no package installation for web play.

If cloning for the first time, use Git for Windows in Command Prompt.

```bat
git clone https://github.com/kasunchamara-git/orun-desktop.git
cd orun-desktop
node --version
npm --version
npm run play:hd
```

If you already have the repository, open a terminal in the existing project and check the working tree before updating. Commit any local edits you want to keep. A fast-forward pull will stop if your branch has diverged.

```bat
git status
git pull --ff-only origin main
npm run play:hd
```

Allow **13 GB of free space**. The first full run prepares 100 court surfaces using up to four CPU workers, checks the build and starts the local HTTP server. Wait for the server address, then visit [127.0.0.1:5173](http://127.0.0.1:5173/). Choose **Begin the journey → Keeper → Take the road**. Click the view to capture the pointer. Escape releases it. Leave the terminal open until you finish. Press **Ctrl+C** to stop.

Use `npm start` for later sessions. You can also run this immediately on a fresh checkout to play the smaller edition. If 5173 is occupied, use `npm start -- 5174` and open the address printed in the terminal. The browser treats this as another save location. Do not open the HTML by double-clicking it.

## First climb

1. Walk north from the opening bell at X 0, Z 4648. On the left is Ila’s echo. Talk with G.
2. Look on the right at X 2.18, Z 4616. Talk to **Anji**. Her pin leads to the Loom Village summit at **X 47, Z 4603**. The western foot of the hill lies close to the opening road.
3. End any fight, then head east toward the small cloth flags. Hold **Left Shift** or **5** and move uphill with WASD. The weapon is hidden during the climbing gait. You can steer diagonally or back down. This system follows solid terrain. Decorative towers, cliff props and the distant mountain backdrop have no handholds.
4. Approach within 3.1 m of the summit marker to earn one Blackstone Shard and two Remnant Dust. The map changes the marker color. Each peak pays once per journey. Return to the guide for another line of dialogue.
5. At the river crossing near X −88, speak with **Varuk** at X −86.1, Z 32. He marks a second summit.

**M** opens the map. Select a point to pin it and clear the pin to return to the story. **T** uses the road network. Take over manually for the final climb. Lit shrine markers allow travel when the game permits it. The map covers X and Z from −5000 to 5000 m. Moving north decreases Z.

## What the comparison changed

The comparison uses the studio’s [development interview with Epic Games Store](https://store.epicgames.com/news/phantom-blade-zero-interview-kung-fu-combat-approachability-authentic-wuxia-homage) and the [PlayStation combat and exploration feature](https://blog.playstation.com/2026/10/28/phantom-blade-zero-how-boss-weapons-transform-combat-and-exploration/), alongside inspection and browser testing of Orun. It is a design comparison. It makes no performance claim about the reference title.

| Design question | Reference observation | Changes in Orun | Remaining difference |
| --- | --- | --- | --- |
| Can the player read intent? | The developers describe working with martial artists and animators to shape the movement. | High, low and draining enemy windups change the shoulders and stance. A visible glint invites a follow-up. | Shared clips and additive poses cannot supply bespoke choreography for every pair of bodies. |
| Does a strike flow into another action? | Fast exchanges combine defense, weapon changes and follow-ups. | Aim considers facing, input direction, line of sight and lock. The actor turns into the strike. Queued Swift cuts leave recovery early. Kick and landing cuts open two new routes. | Weapon grips, armor and secondary motion still require per-model tuning. |
| What invites a detour? | The PlayStation feature connects equipment and traversal with exploration. | Tool-gated vaults remain. New guides, map diamonds and visible flags lead to rewarded climbing routes. | The ridge mechanic follows slopes. There is no universal parkour or wall-running solver. |
| Can players recognize where they are? | Strong silhouettes and gameplay landmarks help navigation. | Five daylight palettes, 100 distinct plans, 20 architectural themes, variable yards and a carved paving pattern per site. | Modular roofs, trees, stalls, gates and props recur. The locations are assembled from shared structures. |

## Controls

These are the defaults for a new profile. Settings → Controls lets you rebind actions, including mouse buttons. If a previous save already used a new key, check for conflicts. The aliases provide a second way to trigger the same action.

| Action | Default input | Binding name |
| --- | --- | --- |
| Forward | W | forward |
| Move left | A | left |
| Back | S | back |
| Move right | D | right |
| Swift style | J | swift |
| Deflect / Guard | K | deflect |
| Phantom style | L | special |
| Breaker | B | breaker |
| Dodge | Space | dodge |
| Sprint | Shift L | step |
| Lock / unlock | F | lock |
| Cycle target | Tab | cycle |
| Sanguine Katana | 1 | katana |
| Twin blades | 2 | twins |
| Moon Odachi | 3 | odachi |
| Spirit Spear | 4 | spear |
| Previous weapon | Bracket L | previous |
| Next weapon | Bracket R | next |
| Crimson Crescent | U | crescent |
| Shadow Strike | H | shadow |
| Thunderfire | Y | infuse |
| Interact | G | interact |
| Journal | N | journal |
| Arsenal | I | arsenal |
| Map | M | map |
| Windstep | T | wind |
| Pause | Escape | pause |
| Edge I | Q | edgeA |
| Edge II | E | edgeB |
| Cycle edge pair | R | cycleEdge |
| Mind’s Eye | V | eye |
| Stealth | C | crouch |
| Medicine I | Z | dew |
| Medicine II | X | lotus |
| Swift · alternate | LMB | mouseSwift |
| Deflect · alternate | RMB | mouseDeflect |
| Surge · alternate | MMB | mouseSpecial |
| Next · alternate | WheelDown | wheelNext |
| Previous · alternate | WheelUp | wheelPrevious |
| Climb (hold) | 5 | climb |
| Leap / diving cut | O | leap |
| Heel kick | P | kick |
| Leap · alternate | Mouse 4 | mouseLeap |
| Kick · alternate | Mouse 5 | mouseKick |

## Combat rhythm

**First exchange.** Lock with F. Use two light hits, watch the blade and spend the flash on Swift or Deflect. Try a heel kick on a guard, then close the gap and switch weapons. Against an archer, keep moving across the line of fire. A leap is an attack opportunity and does not grant the invulnerability of a dodge.

**Footwork.** Locomotion accelerates and brakes. Walk, jog, sprint and crouch use stride phase matching. Locked strafing turns the lower body into travel while the upper body tracks the opponent. The input buffer lasts about 180 ms. Standard light attacks accept a defensive cancel during startup, contact and recovery. Heavy breakers and surges have commitment frames.

**Offense.** A light chain has four steps. Early attack steering interpolates yaw over up to 80 ms. The 120 ms approach targets a visible enemy within 3.5 m and aims for 1.4 m separation. The standard contact window runs from 29% to 68.8% of the swing. The blade glints for 220 ms after eligible landed hits. A Breaker costs 14 Sha-Chi. A surge costs 55 Essence. Switching during a light chain links a Switch-Strike. A ready switch restores the guard bar and starts a 4.5 s refill timer.

**New actions.** Hold sprint and tap crouch outside combat to slide for 0.62 s. Leap with O or Mouse 4. A moving leap can clear low breakable containers. Press Swift in the first 0.55 s to dive. Landing hits targets with a clear line of sight within 3.3 m for 1.35× weapon damage and 1.55× guard damage. P or Mouse 5 spends 9 Sha-Chi on a heel kick. It hits at roughly 0.20 s, in a forward arc within 2.43 m. The base impulse is 16 damage and 47 guard damage. It strips front armor and can interrupt ordinary opponents.

**Defense.** Deflect timing is 92 ms on Master, 150 ms on Standard or 210 ms on Forgiving. Space with a direction dodges. Space on its own retreats. Three difficulty oaths independently adjust the fight. Apprentice is slower, Keeper is the baseline and Unforgiving shortens preparation. The enemy health multipliers are 0.76, 1.00 and 1.22 before encounter scaling.

| Cue | Code | Response |
| --- | --- | --- |
| Gold | n | Guard or tap Deflect. Watch for the next hit. |
| Blue | b | Deflect just before contact for Ghost-Step. |
| Red | r | Dodge through contact. Blocking and parrying fail. |
| Black smoke | d | Get away or switch weapons. Guarding or parrying drains the bar. |

**Execution.** Crouch to approach a non-story patrol from behind, or empty enemy posture. With a clear line inside 3.86 m, use L or middle click. A nearby second target can produce an 800 ms chain prompt. Executions restore Sha-Chi and recover one Spark. A bell refills the six Sparks and both medicine slots.

## Weapon tables

Base values before boons, special hits, passive effects and purchased nodes. The attack interval is the baseline in seconds. Tier I is the starting weapon.

| Weapon | Tier | Damage | Guard | Magic | Reach m | Interval s | Technique |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Sanguine Katana | I | 21 | 20 | 1.00 | 2.53 | 0.34 | Vermilion current |
| Sanguine Katana | II | 25 | 25 | 1.21 | 2.53 | 0.34 | Counter lifesteal |
| Sanguine Katana | III | 29 | 30 | 1.42 | 2.53 | 0.34 | Hold Swift · Iaido |
| Sanguine Katana | IV | 33 | 34 | 1.63 | 2.53 | 0.34 | Blood Moon double cut |
| Twin Shadow Blades | I | 13 | 12 | 1.00 | 2.19 | 0.239 | Silk & smoke |
| Twin Shadow Blades | II | 15 | 15 | 1.21 | 2.19 | 0.239 | Bleed stacks |
| Twin Shadow Blades | III | 18 | 18 | 1.42 | 2.19 | 0.239 | Shadow step echo |
| Twin Shadow Blades | IV | 20 | 21 | 1.63 | 2.19 | 0.239 | Five Shadows extension |
| Moon Odachi | I | 34 | 39 | 1.00 | 3.12 | 0.53 | Falling mountain |
| Moon Odachi | II | 40 | 48 | 1.21 | 3.12 | 0.53 | Armor crush |
| Moon Odachi | III | 47 | 58 | 1.42 | 3.12 | 0.53 | Breaker hyper-armor |
| Moon Odachi | IV | 53 | 67 | 1.63 | 3.12 | 0.53 | Mountain fissure |
| Spirit Spear | I | 19 | 25 | 1.00 | 3.93 | 0.39 | Coiling dragon |
| Spirit Spear | II | 23 | 31 | 1.21 | 3.93 | 0.39 | Deflect thrust |
| Spirit Spear | III | 26 | 37 | 1.42 | 3.93 | 0.39 | Sweeping vault |
| Spirit Spear | IV | 30 | 43 | 1.63 | 3.93 | 0.39 | Dragon Wheel vacuum |

| Weapon | Clip speed | Essence | Swift sequence |
| --- | --- | --- | --- |
| Sanguine Katana | 1.48 | 13 | Sword_Regular_A → Sword_Regular_B → Sword_Dash → Sword_Regular_C |
| Twin Shadow Blades | 1.6 | 17 | Sword_Regular_B → Punch_Cross → Sword_Regular_A → Melee_Hook |
| Moon Odachi | 1.35 | 14 | Sword_Attack → Sword_Regular_C → Sword_Regular_B → Sword_Heavy_Combo |
| Spirit Spear | 1.42 | 12 | Sword_Dash → Punch_Cross → Sword_Attack → Sword_Regular_C |

## Tools, arts and medicine

Equip two Phantom Edges through the Arsenal. Q and E activate the slots. R shifts both assignments by two. At sealed offerings, match the barrier to its tool. Mystic Arts have separate cooldowns.

| Action | Purpose |
| --- | --- |
| Iron Grapple | Pull light foes, close on heavy targets or cross a marked gap. |
| Bashpole | Crack armor and break sealed barriers. |
| Flaming Mane | Sweep a burning arc and clear cursed vines. |
| Crimson Wave | Send a piercing ranged wave through a line of targets. |
| U · Crescent | Five-second cooldown. |
| H · Shadow Strike | Eight-second cooldown. Requires a visible target within 13 m. |
| Y · Infusion | Seven seconds of Thunderfire with a thirteen-second cooldown. |
| V · Mind’s Eye | Five seconds of outlines. Cooldown 15 s, or 10 s with the matching charm. Activate within 16 m of a hunt clue to pin the lair. |
| Z · Rain-Dew | 35 HP plus 10 per medicine level, capped by maximum vitality. |
| X · Warm Lotus | 12 seconds of improved recovery. Gains 3 HP per second plus one per medicine level. |

## Economy and saves

Spend materials in the Arsenal. Resource columns follow the order shown in the inventory. Every new level of a skill node adds 10% to that weapon’s guard damage, up to two levels. Capacity adds 10 maximum Sha-Chi per purchase. Capacity and potency each cap at four. You begin with one charm slot and can reach six.

| Purchase or discovery | Blackstone Shards | Sha-Chi Amber | Ancient Seals | Remnant Dust |
| --- | --- | --- | --- | --- |
| Cost for Tier II | 2 | 1 | 0 | 0 |
| Cost for Tier III | 3 | 2 | 1 | 2 |
| Cost for Tier IV | 5 | 3 | 2 | 4 |
| Training at current level k | 2 | 2 | 1 if k > 1, else 0 | 3 + k |
| Patrol | 1 | 1 | 0 | 2 |
| Story encounter | 2 | 1 | 1 | 5 |
| Side encounter | 3 | 2 | 1 | 4 |
| Hunter or sealed chest | 3 | 2 | 1 | 2 |
| Pilgrim cache | 2 | 1 | 0 | 2 |
| Memory flower | 1 | 1 | 0 | 0 |
| Summit | 1 | 0 | 0 | 2 |

**Available charms.** Parry heals 6 · Ghost lasts +0.2s · Switch break +25% · Essence +15% · Eye cooldown −5s · Draught grants 20 Chi.

**Bells and boons.** Rest outside combat with G. Each flower raises maximum HP by 3. Collecting all 20 adds 60 HP to the initial 100. Where the campaign offers a boon, choose +14% damage, +30 starting Essence or +25 maximum vitality. Saves are local to the browser profile, hostname and port. Keep using the same address. The three storage keys are `orun5/journey`, `orun5/options` and `orun5/keys`. A new oath replaces journey progress and preserves endings and record. Loading an older journey supplies an empty summit list.

## The ten seals

**Spoilers follow.** Each row shows the two alternating phrases in each phase. Read the codes from left to right, using the color table above. Phase two starts below half health. The game adjusts the delays for difficulty and the position of the hit in the phrase.

| Seal | Encounter | X, Z | Signature | Phase 1 | Phase 2 | Response |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Salt impression | 0, 4516 | Salt impression | nb / nr | bnr / nnbr | Leave room for the half-second echo in phase two. |
| 2 | Rahu of the Kiln | 380, 3768 | Furnace mouth | bn / nr | bd / rnb | Leave the marked ground before the slag erupts. Evade the drain charge. |
| 3 | Nila, the Vowkeeper | 140, 2592 | Red thread | nnr / bnb | nnb / rbnn | Move across the thread. The dash tracks a recorded position. |
| 4 | The Briar Ox | -404, 1584 | Antler rush | br / nn | rr / bdr | After the last hit, prepare to cross an expanding ring. |
| 5 | Marshal Dara | 0, 404 | Fleet anchor | nb / rb | dnb / brb | Avoid the anchor pull and crack the renewed front guard. |
| 6 | The Glass Widow | -172, -372 | Borrowed voice | rn / nb | rnr / db | Read the real cue through the decoy and leave the red sweep. |
| 7 | Irav, Hollow Monk | -416, -1352 | Prayer wheel | nr / br | rbr / nd | Time the dodge against the moving ring. |
| 8 | Master Vey | 48, -2304 | Broken lesson | nb / nnr | bnnr / ndbr | Wait for the delayed end of the lesson. A copy follows in phase two. |
| 9 | The Storm Eater | 404, -3496 | Eye of the storm | rb / nr | brd / rnr | Move off the recorded dive target and watch for new rings. |
| 10 | Regent Sova | 104, -4696 | Sluice burst | nnb / bnr | nbnd / brnr | After the delayed cut, move off the geyser and prepare for another pressure ring. |

| Story objective | Journal entry |
| --- | --- |
| Salt impression | The lake has learned Vey’s first lesson. Turn aside the copy’s blade at Loom Village. |
| Rahu of the Kiln | A kiln demon feeds on the names in the clay. Seek its furnace at the Kiln of Names. |
| Nila, the Vowkeeper | Nila vowed to guard the weavers. She has forgotten whom the vow protects. |
| The Briar Ox | At Copper Steps, a beast has grown antlers from the needles of forgotten tailors. |
| Marshal Dara | Dara chained a hundred empty boats together. Break his command at the Bridge of Vows. |
| The Glass Widow | A demon repeats the oaths of the drowned. Use a crossing to reach the North Bank. |
| Irav, Hollow Monk | The old monk took a vow of silence. The bell has given him a thousand voices. |
| Master Vey | Your teacher has the key to the sluice. Reach the Hall of Hands before he forgets why. |
| The Storm Eater | Sova’s last demon will swallow the storm. Hunt it through the Cinder Palace. |
| Regent Sova | At the Crown Sluice the last bell waits. Deflect the blade and roll away from the third knock. |

At the Crown Sluice, giving the sword leads to **The first lesson**. Giving the loom leads to **A crooked thread**. A completed ending unlocks the endless trial. The [story text](Story/The-Debt-of-Rain.md) and [atlas](Story/Atlas.md) contain the original narrative material. Older night descriptions are part of that story treatment. The playable route uses daylight.

## Side encounters and vaults

There are ten hunts, a second optional fight per seal, and thirty treasure sites. Read the Journal with N. The first coordinate pair for a hunt is the clue. Use Mind’s Eye there and follow the marker to the lair. A cursed shrine is wave-based. Duels use a single opponent. The chest tool column identifies the required Edge where applicable.

| Area | Entry | Type | Clue X, Z | Goal X, Z | First role or required Edge |
| --- | --- | --- | --- | --- | --- |
| 1 | The ember hound | hunt | 8, 4521 | 29, 4524 | Behemoth |
| 1 | Knives at the well | ambush | — | -26, 4514 | Knight |
| 1 | Hunter’s coffer | chest | — | 21, 4532 | G to open |
| 1 | Sealed offering | chest | — | -21, 4500 | Iron Grapple |
| 1 | Pilgrim’s cache | chest | — | 5.1, 4641 | G to open |
| 2 | An empty kiln | hunt | 372, 3773 | 347, 3781.8902968936554 | Rhaum |
| 2 | Broken porcelain | duel | — | 412, 3762.782116141077 | Nyra |
| 2 | Hunter’s coffer | chest | — | 359, 3784 | G to open |
| 2 | Sealed offering | chest | — | 401, 3752 | Bashpole |
| 2 | Pilgrim’s cache | chest | — | 356, 3809 | G to open |
| 3 | Thorns of silk | hunt | 148, 2597 | 177, 2606.36508198778 | Krovath |
| 3 | The final spool | ambush | — | 102, 2580.08697214417 | Knight |
| 3 | Hunter’s coffer | chest | — | 161, 2608 | G to open |
| 3 | Sealed offering | chest | — | 119, 2576 | Flaming Mane |
| 3 | Pilgrim’s cache | chest | — | 168, 2637 | G to open |
| 4 | The iron hart | hunt | -412, 1589 | -445, 1592.9878400564191 | Thorn |
| 4 | Ink on copper | duel | — | -378, 1568.070052523797 | Knight |
| 4 | Hunter’s coffer | chest | — | -425, 1600 | G to open |
| 4 | Sealed offering | chest | — | -383, 1568 | Iron Grapple |
| 4 | Pilgrim’s cache | chest | — | -388, 1633 | G to open |
| 5 | The drowned ox | hunt | 8, 409 | 29, 406.7023825328445 | Behemoth |
| 5 | The ferryman’s toll | ambush | — | -32, 390.4244946539547 | Knight |
| 5 | Hunter’s coffer | chest | — | 21, 420 | G to open |
| 5 | Sealed offering | chest | — | -21, 388 | Bashpole |
| 5 | Pilgrim’s cache | chest | — | -20, 445 | G to open |
| 6 | River teeth | hunt | -180, -367 | -205, -370.71246992264196 | Krovath |
| 6 | A glass oath | duel | — | -134, -379.0143647017574 | Nyra |
| 6 | Hunter’s coffer | chest | — | -193, -356 | G to open |
| 6 | Sealed offering | chest | — | -151, -388 | Flaming Mane |
| 6 | Pilgrim’s cache | chest | — | -148, -327 | G to open |
| 7 | The blind choir | hunt | -408, -1347 | -379, -1345.9559084873924 | Rhaum |
| 7 | The silent drum | ambush | — | -442, -1354.2788079934473 | Knight |
| 7 | Hunter’s coffer | chest | — | -395, -1336 | G to open |
| 7 | Sealed offering | chest | — | -437, -1368 | Iron Grapple |
| 7 | Pilgrim’s cache | chest | — | -412, -1303 | G to open |
| 8 | An old promise | hunt | 40, -2299 | 7, -2291.4010938089687 | Thorn |
| 8 | A student returns | duel | — | 80, -2307.722684219597 | Knight |
| 8 | Hunter’s coffer | chest | — | 27, -2288 | G to open |
| 8 | Sealed offering | chest | — | 69, -2320 | Bashpole |
| 8 | Pilgrim’s cache | chest | — | 40, -2259 | G to open |
| 9 | The last wing | hunt | 412, -3491 | 433, -3481.074492273636 | Krovath |
| 9 | Cinder knives | ambush | — | 366, -3506.01850023666 | Knight |
| 9 | Hunter’s coffer | chest | — | 425, -3480 | G to open |
| 9 | Sealed offering | chest | — | 383, -3512 | Flaming Mane |
| 9 | Pilgrim’s cache | chest | — | 400, -3447 | G to open |
| 10 | The red collector | hunt | 96, -4691 | 71, -4685.115170603308 | Rhaum |
| 10 | Watch of the crown | duel | — | 130, -4711.377911833193 | Nyra |
| 10 | Hunter’s coffer | chest | — | 83, -4680 | G to open |
| 10 | Sealed offering | chest | — | 125, -4712 | Iron Grapple |
| 10 | Pilgrim’s cache | chest | — | 120, -4647 | G to open |

## Patrol directory

These are the 50 route spawn points. Active patrols move from these coordinates. Archers use a recorded target point. Watch for the line and move before the impact. Groups can circle while another enemy attacks.

| ID | Patrol | Role | Class | X, Z | Region |
| --- | --- | --- | --- | --- | --- |
| 10 | Reed assassin | Nila | swift | -4716, -4392 | cinder |
| 11 | Bronze guard | Knight | heavy | -1572, -4660 | cinder |
| 12 | Bell archer | Nyra | swift | 1544, -4460 | cinder |
| 13 | Bell warden | Knight | heavy | 4632, -4480 | cinder |
| 14 | Bell warden | Knight | heavy | -3708, -3492 | cinder |
| 15 | Ash behemoth | Behemoth | beast | -448, -3392 | cinder |
| 16 | Bloodhorn beast | Krovath | beast | 2364, -3680 | cinder |
| 17 | Oath guard | Knight | heavy | 3664, -3410 | cinder |
| 18 | Oath guard | Knight | heavy | -4356, -2680 | drum |
| 19 | Hollow monk | Irav | elite | -1672, -2564 | drum |
| 20 | Reed assassin | Nila | swift | 1364, -2588 | drum |
| 21 | Bronze guard | Knight | heavy | 4512, -2498 | drum |
| 22 | Bronze guard | Knight | heavy | -3708, -1510 | drum |
| 23 | Silk stalker | Nyra | swift | -452, -1568 | drum |
| 24 | Bell warden | Knight | heavy | 2352, -1490 | drum |
| 25 | Ash behemoth | Behemoth | beast | 3328, -1604 | drum |
| 26 | Ash behemoth | Behemoth | beast | -4452, -456 | river |
| 27 | Bloodhorn beast | Krovath | beast | -1756, -458 | river |
| 28 | Oath guard | Knight | heavy | 1616, -532 | river |
| 29 | Hollow monk | Irav | elite | 4624, -392 | river |
| 30 | Hollow monk | Irav | elite | -3544, 360 | river |
| 31 | Reed assassin | Nila | swift | -344, 440 | river |
| 32 | Bronze guard | Knight | heavy | 2448, 436 | river |
| 33 | Bell archer | Nyra | swift | 3672, 456 | river |
| 34 | Silk stalker | Nyra | swift | -4656, 1452 | kiln |
| 35 | Bell warden | Knight | heavy | -1760, 1460 | kiln |
| 36 | Ash behemoth | Behemoth | beast | 1288, 1516 | kiln |
| 37 | Bloodhorn beast | Krovath | beast | 4672, 1344 | kiln |
| 38 | Bloodhorn beast | Krovath | beast | -3648, 2572 | loom |
| 39 | Oath guard | Knight | heavy | -536, 2436 | loom |
| 40 | Hollow monk | Irav | elite | 2652, 2472 | loom |
| 41 | Reed assassin | Nila | swift | 3696, 2538 | loom |
| 42 | Bell archer | Nila | swift | -4620, 3512 | loom |
| 43 | Bronze guard | Knight | heavy | -1376, 3344 | loom |
| 44 | Silk stalker | Nyra | swift | 1504, 3620 | loom |
| 45 | Bell warden | Knight | heavy | 4264, 3362 | loom |
| 46 | Bell warden | Knight | heavy | -3724, 4538 | loom |
| 47 | Ash behemoth | Behemoth | beast | -736, 4468 | loom |
| 48 | Bloodhorn beast | Krovath | beast | 2256, 4382 | loom |
| 49 | Oath guard | Knight | heavy | 3504, 4660 | loom |
| 50 | Reed assassin | Nila | swift | 0, 4596 | loom |
| 51 | Bronze guard | Knight | heavy | 256, 3256 | loom |
| 52 | Ash behemoth | Behemoth | beast | -92, 2144 | kiln |
| 53 | Silk stalker | Nyra | swift | -232, 1064 | kiln |
| 54 | Bell warden | Knight | heavy | -164, 876 | river |
| 55 | Oath guard | Knight | heavy | -384, -1048 | drum |
| 56 | Hollow monk | Irav | elite | -60, -2004 | drum |
| 57 | Bell archer | Nyra | swift | 332, -3128 | cinder |
| 58 | Bloodhorn beast | Krovath | beast | 256, -4020 | cinder |
| 59 | Bronze guard | Knight | heavy | 128, -4576 | cinder |

## Landmark and summit directory

Site IDs are zero-based and also identify the generated surface file. Coordinates use metres on the horizontal plane. Rise means added height above the underlying terrain, independent of sea level. The plan uses the named architectural form and trade as a starting point. Road clearance, nearby quest points and relief affect the final placement. Props are shared between places.

| Region | Z bounds in metres | Daylight and landscape |
| --- | --- | --- |
| Loom | Above 2400 | Cool rain, indigo cloth, woven goods, bamboo |
| Kiln | Above 1000 to 2400 | Sandy haze, quarry stone, chimneys |
| River | −1000 to 1000 | Low mist, piers, reeds, ten crossings |
| Drum | −3000 to below −1000 | Pale lavender distance, pines and bells |
| Cinder | Below −3000 | Warm haze, broken timber, furnace yards and wheels |

![Loom Village indigo court](Preview/Indigo-Court.jpg)

| ID | Landmark | Region | Court X, Z | Form / trade | Summit X, Z | Rise m | Local note |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | Mourning Spire | cinder | -4716, -4392 | spire / rites | -4673, -4439 | 16 | Every burial leaves a length of thread here. In winter the threads point towards the missing. |
| 1 | Mirror of Snow | cinder | -3772, -4456 | mirror / winter | -3802, -4513 | 33 | The bell founders polished this basin with salt. Ice still forms in the shape of an open palm. |
| 2 | Old Star Keep | cinder | -2460, -4404 | citadel / stars | -2420, -4454 | 21 | An astronomer drew the constellations on her cuffs. She could always find her way home. |
| 3 | Candle Gorge | cinder | -1572, -4660 | needles / votives | -1605, -4715 | 38 | Miners took two candles underground. One was for the journey, the other for the names on the wall. |
| 4 | Kite Monastery | cinder | -760, -4596 | abbey / kites | -779, -4657 | 26 | Monks sent kites over the peaks to measure the wind. One came down carrying a child’s prayer. |
| 5 | Crown Sluice | cinder | 104, -4696 | wheel / crown | 153, -4737 | 43 | Sova can feel every shutter of the northern canals through the bronze of a single wheel. |
| 6 | Sunless Furnace | cinder | 1544, -4460 | foundry / furnace | 1601, -4431 | 31 | The founder’s furnace was dug so deep that its keepers timed their shifts by birdsong. |
| 7 | Red Salt Pass | cinder | 2388, -4660 | needles / salt | 2435, -4704 | 19 | Salt stained red by the ore in the pass preserves the voices of the mule drivers. |
| 8 | Wolf Bell | cinder | 3528, -4508 | belfry / wolves | 3502, -4567 | 36 | The wolf used to call before the watch bell. Years after its death the guard still waits for it. |
| 9 | Pale Harbour | cinder | 4632, -4480 | harbour / winter | 4682, -4440 | 24 | There is no sea this high. The first pilgrims hauled their boats up here to escape the flood. |
| 10 | West Flint | cinder | -4640, -3380 | quarry / flint | -4657, -3318 | 41 | Every hearth in the western district once took its spark from the same black stone. |
| 11 | Three Widows | cinder | -3708, -3492 | spire / veils | -3655, -3455 | 29 | Three sisters kept the watch together for forty years. The king’s register lists a single soldier. |
| 12 | Chalk Sanctuary | cinder | -2600, -3532 | abbey / chalk | -2548, -3569 | 17 | The people of Chalk write their debts in dust. Each spring they welcome the first hard rain. |
| 13 | Pine Coffins | cinder | -1728, -3348 | orchard / rites | -1766, -3400 | 34 | Carpenters planted a pine for each coffin they made. Soon the forest hid the road. |
| 14 | Twelve Oars | cinder | -448, -3392 | harbour / oars | -403, -3346 | 22 | Twelve oars came back from the north. The boat and its passengers never did. |
| 15 | Cinder Palace | cinder | 404, -3496 | citadel / furnace | 351, -3460 | 39 | The Storm Eater lived in the rafters as a wisp of steam until a bell gave it an appetite. |
| 16 | The Still Forge | cinder | 1548, -3368 | foundry / iron | 1595, -3325 | 27 | The smiths went on strike with their hammers raised. Someone cast their silhouettes in iron. |
| 17 | Sunken Stair | cinder | 2364, -3680 | stair / flood | 2420, -3710 | 44 | When the water is low the steps show the high marks of seven generations of children. |
| 18 | Smokeless Kiln | cinder | 3664, -3384 | kiln / ash | 3684, -3323 | 32 | The last potter here learned to fire clay in a pit beneath wet leaves. The tax men saw no smoke. |
| 19 | Pilgrim’s End | cinder | 4388, -3592 | stair / votives | 4340, -3550 | 20 | A woman finished the pilgrimage alone and waited six winters for her husband to start it. |
| 20 | Icefall Orchard | drum | -4356, -2680 | orchard / winter | -4389, -2625 | 37 | An avalanche buried the first orchard. Every apple since has ripened close to the ground. |
| 21 | Slate Foundry | drum | -3332, -2480 | foundry / slate | -3291, -2431 | 25 | The slates that roof the school were carried south one at a time by its returning pupils. |
| 22 | Crane Bastion | drum | -2464, -2652 | citadel / kites | -2415, -2694 | 42 | Guards copied the long stance of the cranes that nested above them. Vey called it his first lesson. |
| 23 | Sable Gate | drum | -1672, -2564 | gate / ink | -1714, -2516 | 30 | A family of dyers paid the gatekeeper to let them wash their silk in the royal tanks. |
| 24 | Tin Soldiers | drum | -636, -2336 | gate / iron | -689, -2300 | 18 | Apprentices carved little soldiers for the children of the march. The children made them farmers. |
| 25 | Hall of Hands | drum | 48, -2304 | abbey / hands | -6, -2339 | 35 | Each pupil left a palm print here. Vey can still pick out the smallest one with his eyes closed. |
| 26 | Ivory Granary | drum | 1364, -2588 | granary / chalk | 1398, -2534 | 23 | When the grain was gone, the keeper lent the keys to a family of owls. |
| 27 | Bitter Gourd | drum | 2632, -2428 | garden / harvest | 2652, -2367 | 40 | A cook hid medicine in the village stew. The children learned to ask for a second helping. |
| 28 | Watch of Ash | drum | 3512, -2420 | spire / ash | 3466, -2465 | 28 | A watchman once raised the alarm by flinging ash into the sun. The whole district saw it. |
| 29 | Amber Fields | drum | 4512, -2472 | granary / amber | 4573, -2454 | 16 | Farmers keep a handful of last year’s rice above the door. No collector is allowed to touch it. |
| 30 | Cold Quarry | drum | -4420, -1640 | quarry / winter | -4466, -1595 | 33 | Dig two feet into the stone and it is winter. Traders carried blocks south to the fever houses. |
| 31 | Silent Mill | drum | -3708, -1484 | wheel / harvest | -3764, -1452 | 21 | The millstone stopped when the upper canal closed. The keeper still oils the axle on market days. |
| 32 | Thunder Pine | drum | -2492, -1456 | orchard / thunder | -2543, -1495 | 38 | The same tree was struck seven times. People hung bells from it to warn the next storm. |
| 33 | Blue Rope Camp | drum | -1384, -1660 | camp / ropes | -1368, -1722 | 26 | The camp chose blue rope so that rescuers could follow it even through a wall of red dust. |
| 34 | The Drum Gate | drum | -452, -1568 | belfry / drums | -393, -1542 | 43 | Drums relayed news between the ridges. Irav knew the sound of every drummer’s hands. |
| 35 | Widow’s Reach | drum | -416, -1352 | mirror / veils | -370, -1295 | 31 | A widow threw a line across the flood. By sunrise there were forty people on the end of it. |
| 36 | Drowned Crown | drum | 1404, -1524 | stair / crown | 1387, -1462 | 19 | An iron circlet lies at the bottom of the tank. The last king lost it trying to save his horse. |
| 37 | Cloud Kilns | drum | 2352, -1464 | kiln / chalk | 2404, -1427 | 36 | The kiln vents sent a column of steam above the ridge. Fishermen used it to find their way home. |
| 38 | Broken Compass | drum | 3328, -1604 | mirror / stars | 3270, -1576 | 24 | An officer broke his compass here after hearing the order to march on his own village. |
| 39 | Pearl Mine | drum | 4632, -1452 | quarry / pearl | 4670, -1503 | 41 | The first pearl was a bead of glass. The miner kept quiet long enough to feed his family. |
| 40 | High Net | river | -4452, -456 | camp / nets | -4508, -425 | 29 | Nets hung above the quarried road caught stones by day and migrating birds at dusk. |
| 41 | Winter Jetty | river | -3576, -436 | harbour / frost | -3524, -487 | 17 | On the coldest night the ferry ran across the ice on runners made from broken swords. |
| 42 | Jar of Nails | river | -2564, -360 | kiln / iron | -2603, -411 | 34 | Each builder left a nail for the next repair. One rusted jar has outlived four bridges. |
| 43 | Rain Chapel | river | -1756, -432 | abbey / rain | -1698, -405 | 22 | The roof has a hole over every seat. During the drought the congregation sat here and waited. |
| 44 | Temple of Eels | river | -436, -652 | garden / nets | -391, -698 | 39 | An eel in the cistern was the first sign that water still ran beneath the sealed canal. |
| 45 | North Bank | river | -172, -372 | harbour / veils | -232, -349 | 27 | The Glass Widow is made of promises whispered into the river before a dangerous crossing. |
| 46 | Grey Ferry | river | 1616, -532 | harbour / ropes | 1668, -495 | 44 | The ferryman painted his boat grey so that the levy could slip past the watch in the mist. |
| 47 | Potter’s Wharf | river | 2380, -680 | kiln / nets | 2433, -717 | 32 | A hundred broken cups lie under the pier. The potters threw in the ones that would not sing. |
| 48 | Saffron Lock | river | 3384, -632 | wheel / saffron | 3423, -683 | 20 | Dyers poured saffron into the lock to trace a leak. The next morning the palace well ran gold. |
| 49 | Black Sands | river | 4624, -392 | needles / ink | 4589, -446 | 37 | The dark sand sticks to a blade. Smiths once came here with magnets sewn into their sleeves. |
| 50 | South Chain | river | -4464, 592 | gate / chains | -4526, 607 | 25 | The southern chain held back logs for the mill. Marshal Dara had it fitted to the first boat. |
| 51 | Tamarind Ford | river | -3544, 360 | orchard / flood | -3496, 317 | 42 | Travelers put tamarind stones in their mouths to keep the river from learning their names. |
| 52 | Orchid Weir | river | -2732, 588 | wheel / orchid | -2754, 648 | 30 | Orchids grew on the spillway even during the drought. Ila followed their roots to a hidden spring. |
| 53 | Gull Rest | river | -1664, 640 | camp / oars | -1619, 698 | 18 | After the fish left, the gulls learned the hours when the bakers swept their floors. |
| 54 | Silt Garden | river | -344, 440 | garden / silt | -289, 407 | 35 | The flood took the garden wall and brought a whole hillside of fertile soil in return. |
| 55 | Bridge of Vows | river | 0, 404 | gate / fleet | 51, 442 | 23 | Marshal Dara chained empty boats across the channel. Every knot bears the seal of a different house. |
| 56 | Flood Shrine | river | 1556, 512 | abbey / flood | 1609, 476 | 40 | The shrine keeper can tell how much water is coming by the time the ants climb the columns. |
| 57 | Long Wharf | river | 2448, 436 | harbour / trade | 2502, 471 | 28 | A line of porters passed baskets hand to hand. Nobody knew who had paid for the grain. |
| 58 | Lotus Tower | river | 3672, 456 | spire / lotus | 3723, 417 | 16 | The bell here was cast upside down. A lotus flower bloomed in the rainwater trapped inside it. |
| 59 | Red Oar | river | 4304, 608 | harbour / crimson | 4277, 666 | 33 | Paint from the red oar left a line on the flood wall. Nobody was willing to scrub it away. |
| 60 | The Nine Reeds | kiln | -4656, 1452 | garden / reeds | -4720, 1450 | 21 | Nine reeds made the pipes of the village flute. A tenth was kept to teach the next player. |
| 61 | Charcoal Camp | kiln | -3740, 1472 | camp / ash | -3763, 1532 | 38 | The burners marked each bag with a wet thumb. Ila copied the whorl into the hem of her scarf. |
| 62 | Hollow Buddha | kiln | -2536, 1352 | spire / votives | -2573, 1404 | 26 | A mason hid the names of the conscripted inside a bronze statue before sealing its back. |
| 63 | Leaning Pine | kiln | -1760, 1460 | orchard / wind | -1809, 1501 | 43 | On the first day of school Vey made every pupil stand like the crooked tree in the yard. |
| 64 | Teahouse Hill | kiln | -540, 1568 | market / tea | -574, 1622 | 31 | The tea seller never asked where a traveler came from. She asked which cup felt right. |
| 65 | Copper Steps | kiln | -404, 1584 | stair / copper | -452, 1541 | 19 | The Briar Ox grew its first antler from a needle a tailor lost between the copper steps. |
| 66 | Copper Quarry | kiln | 1288, 1516 | quarry / copper | 1257, 1572 | 36 | Workers brought their children scraps of green copper. The scraps became birds, boats and bells. |
| 67 | Old Watch | kiln | 2424, 1636 | citadel / slate | 2380, 1683 | 24 | The youngest guard rang the bell a moment too soon. The levy found an empty village. |
| 68 | Thunder Gate | kiln | 3556, 1604 | gate / thunder | 3502, 1638 | 41 | Thunder rattled the door bolts loose every summer. The gatekeeper learned to sleep against them. |
| 69 | Stag Abbey | kiln | 4672, 1344 | abbey / antlers | 4735, 1335 | 29 | Monks fed a white stag through a famine. Years later its herd led them to a stream. |
| 70 | Wind Palace | loom | -4644, 2480 | citadel / wind | -4705, 2461 | 17 | The palace shutters open towards the mountains. At night they make the sound of a hundred looms. |
| 71 | Jade Stair | loom | -3648, 2572 | stair / jade | -3686, 2624 | 34 | The governor called the stones jade. The masons knew they were green from a century of rain. |
| 72 | Bell Quarry | loom | -2340, 2580 | quarry / bells | -2304, 2633 | 22 | The great bell was tested here before it was hung. Every chisel fell silent at once. |
| 73 | Cedar Pass | loom | -1468, 2424 | needles / cedar | -1443, 2365 | 39 | Cedar smoke kept the moths out of the caravans. The traders smelled of it long after they arrived. |
| 74 | Orchard of Keys | loom | -536, 2436 | orchard / brass | -583, 2479 | 27 | The lock keepers hung spare keys from the branches. In a storm the orchard sounded like applause. |
| 75 | Weaver’s Cut | loom | 140, 2592 | gate / spools | 84, 2622 | 44 | Nila cut the first thread of her oath with her teeth. She kept the other half around her wrist. |
| 76 | Tanners’ Bend | loom | 1524, 2556 | camp / hides | 1560, 2503 | 32 | The tanners moved downstream of the wells. The palace followed them and demanded a second tax. |
| 77 | The Red Loom | loom | 2652, 2472 | loom / crimson | 2670, 2410 | 20 | Ila wove a map of the canals into a wedding cloth. The bride slept beneath it for seven years. |
| 78 | Sun Gate | loom | 3696, 2564 | gate / solar | 3644, 2527 | 37 | At midsummer sunlight touches both hinges together. A pair of sisters used it to set their clocks. |
| 79 | Summer Mausoleum | loom | 4392, 2464 | spire / amber | 4340, 2501 | 25 | The old queen asked for a grave in the warmest place she knew. The gardeners planted shade trees. |
| 80 | High Thatch | loom | -4620, 3512 | granary / straw | -4674, 3478 | 42 | Roofers could cross this district without touching the road. Vey made them practice falling first. |
| 81 | Three Wells | loom | -3468, 3372 | well / chalk | -3518, 3412 | 30 | One well for the living, one for animals and one for travelers. Only the last was kept unlocked. |
| 82 | Reed Garden | loom | -2388, 3532 | garden / bamboo | -2348, 3582 | 18 | A basket maker taught each pattern to two children. The bell could only take it from one at a time. |
| 83 | Fisher’s Bone | loom | -1376, 3344 | camp / netsilk | -1336, 3294 | 35 | A rib of an enormous fish held up the market awning until a carpenter learned to copy its curve. |
| 84 | Salt Yard | loom | -524, 3376 | market / salt | -558, 3322 | 23 | The merchants weigh the salt twice, once in the sun and once in the shade. They charge for the water. |
| 85 | Kiln of Names | loom | 380, 3768 | kiln / names | 416, 3715 | 40 | Rahu tastes the signatures beneath the pots. The unsigned bowls in this district belong to orphans. |
| 86 | Silk Market | loom | 1504, 3620 | market / spools | 1449, 3653 | 28 | Silk was once sold by the length of the buyer’s reach. Vey always went on behalf of the school. |
| 87 | Bronze Mound | loom | 2684, 3432 | stair / brass | 2696, 3495 | 16 | The founders buried a flawed bell here. The ground hummed each time a cart crossed the hill. |
| 88 | The Last Well | loom | 3448, 3572 | well / votives | 3408, 3522 | 33 | A dog found the well by digging under the collector’s bed. He had been selling water for months. |
| 89 | Autumn Court | loom | 4264, 3388 | orchard / amber | 4323, 3413 | 21 | The court sat only after harvest. A good judgment left both families enough grain to see the spring. |
| 90 | West Moth | loom | -4424, 4604 | loom / moths | -4424, 4668 | 38 | Moths followed the first pilgrim lantern all the way west. The shrine still lights one at dusk. |
| 91 | Silent Flute | loom | -3724, 4564 | belfry / reeds | -3754, 4508 | 26 | The flute maker drilled one hole too few. His daughter learned to sing the missing note. |
| 92 | Low Orchard | loom | -2716, 4636 | orchard / harvest | -2712, 4700 | 43 | Short trees let the children gather fruit without a ladder. They kept a basket for the night watch. |
| 93 | Lacquer Pool | loom | -1384, 4348 | mirror / lacquer | -1396, 4411 | 31 | The lacquer workers laid their bowls upside down to dry. Rain turned the yard into a drum. |
| 94 | Votive Ring | loom | -736, 4468 | mirror / votives | -763, 4526 | 19 | Each family gave a ring to pay for the canal. Sova melted her own into the first gate. |
| 95 | Loom Village | loom | 0, 4560 | loom / indigo | 47, 4603 | 36 | Kesara and Ila learned their three knocks here, on opposite sides of a locked school door. |
| 96 | Old Rice Mill | loom | 1596, 4548 | wheel / rice | 1653, 4577 | 24 | The miller could hear a single stone among the grain. His daughter checks every handful now. |
| 97 | Ashen Fields | loom | 2256, 4408 | granary / ash | 2251, 4472 | 41 | The ash of the burned tax ledgers made this the richest soil in the district. |
| 98 | The Red Wall | loom | 3504, 4660 | citadel / crimson | 3563, 4686 | 29 | A red wall separated the sword school from the dyers. Both sides claimed to have painted it first. |
| 99 | Morning Gate | loom | 4312, 4440 | gate / sunrise | 4356, 4393 | 17 | The eastern gate opens before dawn. Its keeper refuses to make the sun wait. |

## Shrines and bridges

The first ten checkpoints are on the main route. Use G at a lit bell for full recovery. Cross the river at Z 0 near one of the following X coordinates in metres. The safe strip is within 3.8 m of its centerline.

-4456 · -3560 · -2648 · -1712 · -392 · -88 · 1584 · 2416 · 3528 · 4464

| Shrine | X, Z | Region |
| --- | --- | --- |
| 1 | 0, 4648 | loom |
| 2 | 348, 3816 | loom |
| 3 | 160, 2644 | loom |
| 4 | -396, 1640 | kiln |
| 5 | -28, 452 | river |
| 6 | -156, -320 | river |
| 7 | -420, -1296 | drum |
| 8 | 32, -2252 | drum |
| 9 | 392, -3440 | cinder |
| 10 | 112, -4640 | cinder |
| 11 | -3772, -4456 | cinder |
| 12 | 2388, -4660 | cinder |
| 13 | -1728, -3348 | cinder |
| 14 | 3664, -3384 | cinder |
| 15 | -2464, -2652 | drum |
| 16 | 4512, -2472 | drum |
| 17 | -3708, -1484 | drum |
| 18 | 2352, -1464 | drum |
| 19 | -1756, -432 | river |
| 20 | 3384, -632 | river |
| 21 | -2732, 588 | river |
| 22 | 4304, 608 | river |
| 23 | -3740, 1472 | kiln |
| 24 | 2424, 1636 | kiln |
| 25 | -1468, 2424 | loom |
| 26 | 3696, 2564 | loom |
| 27 | -2388, 3532 | loom |
| 28 | 4264, 3388 | loom |
| 29 | -3724, 4564 | loom |
| 30 | 2256, 4408 | loom |

## Memory flowers

Each item includes the fragment stored in the game. Approaching within 3.35 m collects a new flower and plays the whisper cue.

| Flower | Name | X, Z | Fragment |
| --- | --- | --- | --- |
| 1 | Potter’s thumb | -4716, -4392 | I knew the cup was level when the water stopped trembling. |
| 2 | A farmer’s count | 1544, -4460 | My daughter counted the seedlings. I counted her footsteps. |
| 3 | Knots of the watch | -2600, -3532 | I tied one last knot so the watch rope would hold until sunrise. |
| 4 | A reed flute | 3664, -3384 | An old song came back through the holes in a reed. |
| 5 | Kiln keeper’s fire | -4356, -2680 | The flame turned blue. That was when I sealed the kiln. |
| 6 | A dancer’s turn | 1364, -2588 | My son remembered the step I forgot. We finished the dance. |
| 7 | The scribe’s hand | -2492, -1456 | I wrote our names in the margin so the bell could never take them. |
| 8 | The dyer’s eye | 3328, -1604 | That last streak of red in the sky is the colour I was looking for. |
| 9 | The doctor’s pulse | -4452, -456 | I counted the beats in his wrist until he woke. |
| 10 | A maker’s chisel | 1616, -532 | My chisel left a little moon on every door I made. |
| 11 | The ferryman | -2732, 588 | I watched the far bank. The current did the rest. |
| 12 | A bellows breath | 3672, 456 | My apprentice took my place at the bellows. |
| 13 | The first sail | -4656, 1452 | The wind pulled the needle from my hand. |
| 14 | The grain scale | 1288, 1516 | I knew the weight of a harvest before I could read. |
| 15 | The paint pot | -2340, 2580 | Yellow ochre. Two drops of oil. Now I remember. |
| 16 | Two clay birds | 3696, 2564 | She moulded one for each of us. |
| 17 | A sailor’s chart | -4620, 3512 | The stars make a crooked path home. |
| 18 | A fallen note | 1504, 3620 | If you tune the strings too tightly they weep. |
| 19 | Old bread | -2716, 4636 | Somewhere I still know how to feed my sons. |
| 20 | The last knot | 3504, 4660 | Ila taught me the knot that holds a name. |

## Character and weapon handoff

The [Highroads reference folder](Art/Highroads/README.md) contains ten separate PNGs. The character views describe the subject’s own left and right. Model the rope, plate attachments and ribbons separately when useful. Check all views against the front for small inconsistencies. The two weapon drawings are concepts for future meshes. The runtime still equips four primary weapons.

| Role | Front | Back | Left | Right |
| --- | --- | --- | --- | --- |
| Anji | [front](Art/Highroads/Anji-front.png) | [back](Art/Highroads/Anji-back.png) | [left](Art/Highroads/Anji-left.png) | [right](Art/Highroads/Anji-right.png) |
| Varuk | [front](Art/Highroads/Varuk-front.png) | [back](Art/Highroads/Varuk-back.png) | [left](Art/Highroads/Varuk-left.png) | [right](Art/Highroads/Varuk-right.png) |

[Sunspoke polearm](Art/Highroads/Sunspoke.png) · [Cloudspindle staff](Art/Highroads/Cloudspindle.png)

The 19 manifest entries below represent 19 roles. Twelve use fitted bodies. Anji uses a recolored stock Nila rig and Varuk a recolored stock Vey rig. The stock geometry remains available when a fitted model fails. Asset paths below are relative to public/assets/.

| Role | Source | Rig profile |
| --- | --- | --- |
| Anji | models/Nila.glb | orun |
| Varuk | models/Vey.glb | orun |
| Kesara | models/cast/Kesara.glb | bound |
| Vey | models/cast/Vey.glb | bound |
| Sova | models/cast/Sova.glb | bound |
| Rahu | models/Rahu.glb | orun |
| Nila | models/Nila.glb | orun |
| Thorn | models/Thorn.glb | orun |
| Tavi | models/Tavi.glb | orun |
| Storm | models/Storm.glb | orun |
| Behemoth | models/cast/Behemoth.glb | bound |
| Dara | models/cast/Dara.glb | bound |
| Ila | models/cast/Ila.glb | bound |
| Irav | models/cast/Irav.glb | bound |
| Knight | models/cast/Knight.glb | bound |
| Krovath | models/cast/Krovath.glb | bound |
| Nyra | models/cast/Nyra.glb | bound |
| Rhaum | models/cast/Rhaum.glb | bound |
| Widow | models/cast/Widow.glb | bound |

For a replacement, export a skinned binary GLB with embedded resources and a named right hand. Use I → Wardrobe → Role and load a local file. Test the neutral pose, movement, climbing, slide, guard and swing. Adjust scale, yaw, lift and the two hand positions and rotations in radians. Copy the resulting JSON entry to the characters object of `public/assets/manifest.json`. Copy the file into `public/assets/custom/` under the same case-sensitive name. A list of filenames in `public/assets/custom/manifest.json` populates the custom picker. Previewing a file alone never persists a model. For a public release, track redistributable model files explicitly or the manifest may point to a file ignored by Git.

## Rendering and storage

A generated cloud sky supplies the visible day. A warm directional key and cool hemisphere fill replace the dark wash. The existing environment image still contributes to wet reflections. Exponential fog follows latitude. The renderer uses ACES, optional bloom, FXAA and impact effects. Medium is the default. The cap is a ceiling. Raising it cannot create more detail in a low-resolution source.

| Preset | Render scale | Shadow | Cap | Local lights | Rain index | Mist index | FXAA | Bloom |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Low | 55% | Off | 1024 | 6 | 1 | 0 | Off | Off |
| Medium | 75% | 1024 | 2048 | 6 | 2 | 1 | On | On |
| High | 90% | 2048 | 2048 | 10 | 3 | 2 | On | On |
| Ultra | 100% | 4096 | 4096 | 10 | 3 | 2 | On | On |
| Cinematic | 100% | 4096 | 4096 | 14 | 3 | 3 | On | On |

**HD data layout.** Each court uses 4096 × 4096 texels. The first plane has 3 bytes per texel for albedo. The second has 4 bytes per texel for normal X and Y, roughness and ambient occlusion. That is 117,440,512 bytes per court and 11,744,051,200 bytes for all 100. The storage figure reflects raw procedural paving. It does not measure the amount of hand-authored art, motion capture or story content.

**Loading.** The Node server serves the generated catalog in place of the empty core catalog when installed. Within 126 m the nearest eligible court supplies its pavement through a worker. The worker reads row groups, filters to the selected resolution and transfers the two output buffers. The renderer reconstructs normal Z in the shader. At 4096, the two RGBA textures need about 128 MiB without mipmaps and about 171 MiB with a full mip chain. This excludes CPU buffers, GLB assets and render targets. Hardware VRAM usage may differ from this estimate. Leaving the area or changing the cap terminates the old worker and releases the old surfaces.

**Regions.** The terrain keeps a three-by-three window of 80 m tiles. Optional [regional packs](PACKS.md) are selected independently at borders within 180 m. Their declared memory budgets are 384, 768 and 1152 MiB across the three caps. There is no guaranteed global memory ceiling. The [asset guide](ASSETS.md) and [credits](public/assets/notices/credits.txt) cover the existing models and libraries. The new footwork library contains 12 additional animation clips from the Quaternius sources already under Workshop/deps, giving 41 Kesara clips in the browser check.

## Reproduce the checks

Run these from Command Prompt in the project directory. The Chrome harness is optional for developers. It requires desktop Chrome and Playwright Core. If Chrome lives elsewhere, set CHROME_PATH to the browser executable for that terminal.

```bat
npm run build
npm test
npm run audit:packs
npm install --no-save --package-lock=false playwright-core
npm run test:browser
```

To build or inspect the full local edition separately, run the following.

```bat
npm run install:hd
npm run verify:hd
npm run build
npm run test:browser
npm start
```

If a checksum fails, stop the game, run `npm run install:hd -- --repair` and repeat verification. If installation is interrupted, rerun the install command. Do not launch two installers in the same folder. The generated folder `public/assets/stonework/` stays outside Git. Keep the catalog with its files. Restart the page after installing. To return to the small version, move the entire stonework folder out of public/assets while the server is stopped.

The automated route exercise covers the ten story objectives and road collision. The browser exercise drives deterministic gameplay, tests a real ascent and reward, evaluates both guide interactions, inspects combat state and renders WebGL2. With HD enabled it also checks resolution and surface release. This is Linux software-rendered validation. Test frame pacing, input latency, animation contact, memory and long-distance travel on the intended Windows hardware before a release. See [CHECKS.md](CHECKS.md).

## Developer map

These are the main editing locations. The runtime uses unbundled ES modules.

| Path under the repository | Purpose |
| --- | --- |
| public/game/main.js | Boot, guide interactions, camera, saves and simulation loop |
| public/game/road.js, ridges.js | Height sampling, routes, slopes, flags and rewards |
| public/game/places.js, towns.js | 100 place plans, seeded colors, architectural modules and working yards |
| public/game/world.js, architecture.js, geometry.js | Tile lifetime, materials, batching, scenery and collisions |
| public/game/daylight.js, biomes.js, weather.js, renderer.js | Visible sky, distance haze, rain, water and render passes |
| public/game/assets.js, streaming.js | Rig fallback, decoders, regional admission and disposal |
| public/game/stonework.js, stone-worker.js | Courtyard selection, decoded maps and material lifetime |
| public/game/actors.js, footwork.js | Retargeting, body rotation, locomotion and new techniques |
| public/game/combat.js, weapon.js, bosses.js | State machine, equipment, telegraphs and hazards |
| public/game/edges.js, arts.js, effects.js, audio.js | Utility actions, magic, particles and audio |
| public/game/progression.js, ui.js, settings.js | Save schema, quest graph, map, settings and remapping |
| public/game/calibrator.js | Preview and export custom character settings |
| Workshop/footwork.mjs | Rebuild the bundled skeletal data with node Workshop/footwork.mjs |
| tools/stonework.mjs, serve.mjs, build.mjs | Local install, checksums, HTTP ranges, validation |
| checks/route.mjs, play.mjs, browser.mjs | Route simulation, gameplay and GPU checks |
