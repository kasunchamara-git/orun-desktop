# Orun · The Debt of Rain

**The Ten Seals**  ·  Desktop Web 0.5.0  ·  Player handbook, complete atlas and developer reference

*Every storm costs a memory.*

A potter puts down his tools the morning the rain returns. His hands no longer know how to shape a cup. Play as Kesara, a former collector of water debts, and follow your sister Ila’s trail from Loom Village to the Crown Sluice. The road leads through ten seals. At the last one, the bell asks for a skill that someone is willing to give.

> **First playthrough** — Read the quick start, controls and fighting guide. Stop at the spoiler divider if you want to discover the names, memories and endings in play. The technical reference and file inventory also contain names from the story.

**Reading this file.** In Antigravity open this Markdown file and use the Markdown preview. In an editor with VS Code shortcuts, `Ctrl+Shift+V` opens the preview. Use the document outline or `Ctrl+F` for an exact action, location, code identifier or file. No additional images, fonts or network connection are needed to read this handbook. The playable game and its binary assets are distributed in `OrunDesktop-0.5.zip`.

**Evidence.** This edition documents the files in that archive. Values come from its game modules and world data, the accompanying story treatment, release checks and the additional data checks described below. Advice is labeled separately from game rules. Times use simulation seconds unless a unit is printed. Distances are horizontal metres unless specified. Tables use the initial bindings. Internal numbers starting at zero are labeled separately from player-facing numbers.

## Contents

**Choose a path**

- **Play now** — Chapters 02–11. For the first fight, go straight to [the opening route](#03-first-five-minutes).
- **Find an encounter, item or story beat** — Chapters 12–18. These include spoilers.
- **Adjust the game or recover a save** — Chapters 19–20.
- **Understand the code and replace assets** — Chapters 21–27.
- **Test, publish and audit** — Chapters 28–32.

**Player guide**

- [01 Edition and scope](#01-edition-and-scope)
- [02 Windows and Antigravity quick start](#02-windows-and-antigravity-quick-start)
- [03 First five minutes](#03-first-five-minutes)
- [04 Complete controls and interface](#04-complete-controls-and-interface)
- [05 Health, Sha-Chi and defensive timing](#05-health-sha-chi-and-defensive-timing)
- [06 Weapons, combos and damage calculations](#06-weapons-combos-and-damage-calculations)
- [07 Mystic arts and combat tactics](#07-mystic-arts-and-combat-tactics)
- [08 Arsenal economy and upgrades](#08-arsenal-economy-and-upgrades)
- [09 Enemy behavior and difficulty](#09-enemy-behavior-and-difficulty)
- [10 Exploration, map and checkpoints](#10-exploration-map-and-checkpoints)
- [11 Gifts, endings and completion rules](#11-gifts-endings-and-completion-rules)

**Story and atlas**

- [12 Campaign walkthrough and story encounters](#12-campaign-walkthrough-and-story-encounters)
- [13 Story treatment and character direction](#13-story-treatment-and-character-direction)
- [14 Side missions and every treasure](#14-side-missions-and-every-treasure)
- [15 Checkpoints and collectible memories](#15-checkpoints-and-collectible-memories)
- [16 Patrol register](#16-patrol-register)
- [17 Landmark atlas and all field notes](#17-landmark-atlas-and-all-field-notes)
- [18 Road network and river crossings](#18-road-network-and-river-crossings)

**Configuration and persistence**

- [19 Settings and camera](#19-settings-and-camera)
- [20 Save format, backups and recovery](#20-save-format-backups-and-recovery)

**Engineering and art**

- [21 Program structure and execution order](#21-program-structure-and-execution-order)
- [22 Terrain generation, architecture and collision](#22-terrain-generation-architecture-and-collision)
- [23 Lighting, materials and screen effects](#23-lighting-materials-and-screen-effects)
- [24 Interface design and sound](#24-interface-design-and-sound)
- [25 Asset manifest and loading behavior](#25-asset-manifest-and-loading-behavior)
- [26 Models, skeletons and motion catalog](#26-models-skeletons-and-motion-catalog)
- [27 Custom character, prop and texture recipes](#27-custom-character-prop-and-texture-recipes)

**Operations and appendices**

- [28 Building, serving and regression checks](#28-building-serving-and-regression-checks)
- [29 GitHub and public hosting](#29-github-and-public-hosting)
- [30 Performance, troubleshooting and release limits](#30-performance-troubleshooting-and-release-limits)
- [31 Credits and file inventory](#31-credits-and-file-inventory)
- [32 Quick reference and glossary](#32-quick-reference-and-glossary)

---

## 01 Edition and scope

| Item | Desktop release |
| --- | --- |
| Identity | Orun · The Debt of Rain / The Ten Seals. Package `orun-the-debt-of-rain`, version `0.5.0`. |
| Archive | `OrunDesktop-0.5.zip` · 91,180,978 bytes · 86.96 MiB compressed. |
| SHA-256 | `7b0f9899fb8437b0c1e1d0b8c4b336590a8818d8fe66f058816e54560ba706c3` |
| Extracted files | 183 files · 146,189,679 bytes, under `OrunDesktop/`. |
| Static website | 118 files · 94.65 MiB under `public/`. |
| Platform | Single-player desktop browser. Three.js r180, WebGL 2, ES modules, HTML, CSS, Web Audio and localStorage. |
| Input | Mouse with pointer capture and keyboard. Alternate keys cover all mouse combat actions. No touch HUD or native mobile package in this edition. |
| World | One 10,000 m by 10,000 m province. 100 named landmarks, 30 checkpoint shrines, 20 collectible memories, 10 contacts and 10 river bridges. |
| Encounters | 10 ordered story fights, 50 independent patrols, 10 one-foe hunts and 10 two-foe ambushes. That gives 90 individual opponents for a full clear, before repeats and trials. |
| Gear | Four equipped styles, four tiers per weapon including the starting tier, three material types, three mystic arts and two boon selections. |
| Modes | Campaign, continued free exploration after the ending and an unlockable endless duel mode. Three starting oaths, three independently adjustable reaction windows, two endings. |
| Local services | A local HTTP server serves the site. No login, remote inventory, multiplayer, cloud save, database or API key. |

The design combines martial swordplay, old waterworks and magic drawn from skilled hands. It is an original setting. The present build uses stylized, clothed skeletal models, modular scenery and written story cards. Character illustrations are art references. The eight playable or visible rig files, repeated building pieces, two preview images and live WebGL presentation have different purposes.

**What counts as finished in a save.** Releasing all ten seals opens the last payment. Selecting an ending records that outcome. Optional hunts, ambushes, treasures, patrols, memories, visits, upgrades and shrine discoveries can continue afterwards. There is no requirement to fully loot the province before the decision. The game has no official 100% badge. A completion checklist appears later in this guide.

[Back to contents](#contents)

---

## 02 Windows and Antigravity quick start

### Extract and open

1. In Windows Explorer, right-click `OrunDesktop-0.5.zip` and choose **Extract All**. Pick a folder you can write to. Do not work from the compressed folder preview.
2. In Antigravity select **File → Open Folder**. Choose the inner `OrunDesktop` directory that contains `package.json`, `PlayWeb.cmd`, `public`, `tools` and `checks` at the same level.
3. Select **Terminal → New Terminal**. Choose **Command Prompt** from the terminal profile menu. All Windows examples below use CMD. If you already opened that folder, you can skip the `cd` line in the example.
4. Check that the directory and installation are correct. Substitute your own path if you extracted elsewhere.

```bat
cd /d "%USERPROFILE%\Downloads\OrunDesktop"
dir
dir public
node --version
npm --version
```

Use Node.js 24 for the documented setup. The package declares a minimum of `22.15.0`. The bundled browser code and Three.js modules need no dependency install for ordinary play. If Node is missing, use the [Node.js installer](https://nodejs.org/) or the following command. Close and reopen Antigravity after installation.

```bat
winget install --id OpenJS.NodeJS.LTS -e
```

### Validate and play

```bat
npm run build
npm test
npm start
```

Run these in order. The first command validates the existing static website. The second simulates travel and checks paths. The third starts the server and stays in the foreground. Open [the local game](http://127.0.0.1:5173/) in an up-to-date desktop Chrome or Edge browser with graphics acceleration enabled. Allow time for the world, textures and rigs to load. Keep the terminal running. Use `Ctrl+C` to stop it. If CMD asks whether to terminate the batch job, press `Y` then Enter.

For subsequent launches, `npm start` alone is sufficient. `npm run dev` is another name for this same server. You can also double-click `PlayWeb.cmd` in the root after installing Node. It starts the game server and opens the browser. Use one launcher at a time. Do not double-click `public/index.html`. Local file URLs cannot reliably load the project’s module graph and fetch requests.

If the port is occupied, use a different port and visit the address the terminal prints. The example uses [port 5174](http://127.0.0.1:5174/). Changing the port creates a different browser save location.

```bat
npm start -- 5174
```

### Optional archive verification before extraction

```bat
certutil -hashfile "%USERPROFILE%\Downloads\OrunDesktop-0.5.zip" SHA256
```

Run this against the original downloaded archive. Compare the complete output with the digest in the edition table. Repacking the folder can change the ZIP digest even if individual files are unchanged. The inventory at the end includes individual file checksums for that case.

[Back to contents](#contents)

---

## 03 First five minutes

1. Choose **Begin the journey**. Pick **Apprentice** for slower incoming attacks or **Keeper** for the default encounter balance. Select **Take the road**. The text on the first card is Ila’s instruction to hold the steps until morning.
2. You start facing north at the lit shrine, `X 0, Z 4648`. Click the 3D scene if the pointer remains visible. Move the mouse slightly to check camera capture. The letter `W` moves relative to the camera.
3. Walk forward and right towards Tavi at `2.96, 4642.5`. Get within 2.95 m and press `G` to read the contact line. If you are already beside a coffer, the coffer takes priority.
4. Approach the glowing Pilgrim’s cache at `5.1, 4641`, get within 2.87 m and press `G`. Your bag should now hold **2 Blackstone Shards, 1 Sha-Chi Amber and 0 Ancient Seals**.
5. Press `I`. Under Sanguine Katana choose **Temper**. The first tier costs exactly the cache contents. Attack rises from 21 to 25, guard break from 20 to 25 and magic scaling from 1.00 to 1.21. Resume play.
6. Tap `T`. Windstep follows the road towards the current objective. The first patrol is anchored at `0, 4596`, about 52 m north of the starting shrine. The patrol moves. Your first contact will usually be closer. The road assist stops on engagement.
7. Use `F` if you need to lock on. Leave space to watch the shrinking cue. On an ordinary gold strike, try tapping `RMB` just before contact. If the posture bar empties, close in and press `MMB` or `L` during the break. If the enemy is still standing, land a light cut and use `B` to force a breaker.
8. After the patrol you can press `T` again. The first story target is at `0, 4516`, 132 m from the starting point. Approaching the flanking alleys can start a separate hunt or ambush. Stay near the road if you want a single duel.
9. Check `N` for the journal, `M` for the map and `I` for the Arsenal. Open `Esc` to change timing, controls, effects or audio. Select **Resume** and click the scene if the browser has released the pointer.

**First fight drill.** Attack once, wait for the blade trail to disappear, then dodge. Repeat and deflect during recovery instead. Once comfortable, practice a four-cut chain. A blue attack rewards a last-moment right click. A red attack rewards a last-moment dodge. A held guard is only safe against ordinary gold attacks while you have enough Sha-Chi.

**What the opening teaches.** The first cache pays for a tier immediately. The first patrol introduces a fight before the first seal. Shrine activation, talking and opening treasure use different proximity checks. A title-screen **Sword school** card repeats the essentials without advancing the campaign.

[Back to contents](#contents)

---

## 04 Complete controls and interface

| Action | Default | Code | Input ID | Behavior |
| --- | --- | --- | --- | --- |
| Forward | `W` | `KeyW` | `forward` | Follow camera forward. Manual steering stops Windstep. |
| Move left | `A` | `KeyA` | `left` | Strafe relative to the view. |
| Back | `S` | `KeyS` | `back` | Reverse relative to the view. |
| Move right | `D` | `KeyD` | `right` | Strafe relative to the view. |
| Swift style | `J` | `KeyJ` | `swift` | LMB. Tap again to queue a new cut. |
| Deflect / Guard | `K` | `KeyK` | `deflect` | RMB. Tap for a deflect, hold for a normal guard, weave for a breaker. |
| Phantom style | `L` | `KeyL` | `special` | MMB. Finish a broken opponent first or spend 55 Essence. |
| Breaker | `B` | `KeyB` | `breaker` | Direct breaker, costs 14 Sha-Chi. |
| Dodge | `Space` | `Space` | `dodge` | With movement, dodge that way. Without movement, step back relative to the hero. |
| Directional step | `Left Shift` | `ShiftLeft` | `step` | Left Shift plus movement. Shift with RMB can request a breaker. |
| Lock / unlock | `F` | `KeyF` | `lock` | Toggle a target lock. |
| Cycle target | `Tab` | `Tab` | `cycle` | Cycle through eligible targets. |
| Sanguine Katana | `1` | `Digit1` | `katana` | Equip slot 1. |
| Twin blades | `2` | `Digit2` | `twins` | Equip slot 2. |
| Moon Odachi | `3` | `Digit3` | `odachi` | Equip slot 3. |
| Spirit Spear | `4` | `Digit4` | `spear` | Equip slot 4. |
| Previous weapon | `[` | `BracketLeft` | `previous` | Cycle backward, also available with the wheel. |
| Next weapon | `]` | `BracketRight` | `next` | Cycle forward, also available with the wheel. |
| Crimson Crescent | `Q` | `KeyQ` | `crescent` | Launch the short-range crimson wave. |
| Shadow Strike | `E` | `KeyE` | `shadow` | Cross behind a visible target within 13 m. |
| Thunderfire | `R` | `KeyR` | `infuse` | Infuse melee attacks for seven seconds. |
| Interact | `G` | `KeyG` | `interact` | Open, speak or rest depending on proximity. |
| Journal | `N` | `KeyN` | `journal` | Open or close the Journal. |
| Arsenal | `I` | `KeyI` | `arsenal` | Open or close the Arsenal. |
| Map | `M` | `KeyM` | `map` | Open or close the province map. |
| Windstep | `T` | `KeyT` | `wind` | Start or stop automated road following outside combat. |
| Pause | `Escape` | `Escape` | `pause` | Rebindable pause action. Escape also remains reserved. |

### Mouse and keyboard behavior

- The mouse turns the camera with pointer lock. LMB is swift, RMB is deflect or guard, MMB is Phantom style, the wheel changes slots. Right-click menus and middle-button auto-scroll are suppressed in play. Keys `J`, `K` and `L` work if your mouse lacks a reliable middle button.
- A short horizontal flick while locked can change targets. Lower the switching sensitivity if normal camera corrections switch foes too easily. `F` releases the target. Use `Tab` for deliberate cycling.
- The keyboard reads physical `KeyboardEvent.code` positions. On a non-US layout the printed character may differ. A key press starts an action. Key repeat does not perform a whole light combo. Release the guard key or mouse button to drop a held guard.
- `Esc` is reserved. It can release pointer lock, open the settings view, dismiss a listening key slot or return from a page. The home, boon, defeat and final-choice screens require their own actions. The browser may require a new click before it will recapture the mouse.
- A movement input with Shift already down can begin a dodge. Pressing Shift while moving also requests it. If you only want the heavy follow-up, use `B` to avoid accidentally stepping.

### Reading the screen

Vitality is Kesara’s remaining life. Sha-Chi pays for heavy attacks and guarding. Essence pays for Phantom surges. Read the weapon name, style, tier, active infusion and art cooldowns together. The selected opponent’s life and posture are separate. The colored cue and decreasing time ring show the attack about to resolve. The posture-break prompt has a short lifetime. A disappearing prompt does not tell you whether you still have the distance for a finisher.

The objective display follows your manual pin when one exists. The route, local name, interaction prompt, combat messages and short streak count provide context. The FPS readout can be enabled independently. The overlay scales separately from the rendered scene. An empty Essence bar does not prevent casting the three cooldown-based arts.

[Back to contents](#contents)

---

## 05 Health, Sha-Chi and defensive timing

### The three resources

**Vitality** starts at 100. Add 3 per recovered memory and 25 per Red thread gift. Twenty memories give 160 HP before gifts. Two Red threads plus every memory give 210. Memory pickup heals 15 subject to the new maximum. A defeated enemy heals 18 even when it is only the first member of an ambush. A gift selection fills HP. Shrine rest restores vitality and guard.

**Sha-Chi** is the player’s 100-point guard reserve. Normal movement and idling regenerate 16 per second when no move, stun or guard press is active. Holding a live shield drains 7 per second. The initial held-button interval before the shield activates neither drains nor regenerates. A successful held block also consumes 18. A breaker spends 14 up front. Losing all guard releases the shield. Swapping to another weapon restores up to 22, with a 0.78 s cooldown on the restoration.

**Essence** has a cap of 100 and starts at zero unless Deep well has been selected. A non-surge weapon hit builds it. Perfect defense, Ghost-Step and smashable supplies also build it. A surge consumes 55. A guard-break execution is free. Returning to a checkpoint through a reset initializes Essence from your gifts. A simple shrine rest leaves the existing amount alone.

### Oath versus reaction window

An oath is chosen for a journey. It affects opponents. The timing option changes the player’s deflect and perfect-dodge allowance independently, including during the same journey.

| Oath | ID | Enemy HP and posture | Tell duration | Incoming HP damage | Gold / blue / red HP damage |
| --- | --- | --- | --- | --- | --- |
| Apprentice | 0 | 0.76× | 1.24× | 0.69× | 11.73 / 22.08 / 26.91 |
| Keeper | 1 | 1× | 1× | 1× | 17 / 32 / 39 |
| Unforgiving | 2 | 1.22× | 0.86× | 1.31× | 22.27 / 41.92 / 51.09 |

| Timing option | Perfect interval before impact | Held guard starts after | When to use |
| --- | --- | --- | --- |
| Master | 92 ms | 125 ms | For deliberate last-instant presses. There is a brief gap before a continuous shield begins. |
| Standard | 150 ms | 150 ms | Default. Watch for the cue to brighten near the end. |
| Forgiving | 210 ms | 210 ms | Useful for learning patterns and playing at uneven frame rates. |

### Read the strike

| Attack | Code and cue | Keeper tell | Held guard | Timed deflect | Timed dodge |
| --- | --- | --- | --- | --- | --- |
| Normal | `n` · gold `#ffd899` | 550 ms | Works with at least 18 guard | 1 base damage, 53 posture, +14 Essence, counter ready | Ghost-Step |
| Brutal | `b` · blue `#229eff` | 720 ms | Fails | 1 base damage, 80 posture, Ghost-Step if the attacker survives | Ghost-Step |
| Killer | `r` · red `#ff190a` | 870 ms | Fails | Fails even if perfectly timed | Ghost-Step |

| Oath | Gold ms | Blue ms | Red ms | Gold in phase 2 | Blue in phase 2 | Red in phase 2 |
| --- | --- | --- | --- | --- | --- | --- |
| Apprentice | 682 | 892.8 | 1078.8 | 579.7 | 758.88 | 916.98 |
| Keeper | 550 | 720 | 870 | 467.5 | 612 | 739.5 |
| Unforgiving | 473 | 619.2 | 748.2 | 402.05 | 526.32 | 635.97 |

The cue contracts from scale 1.83 towards 0.44. Its brightness multiplier rises from 1.55 to 5 inside the selected timing interval. The opponent stops correcting aim at that point and begins the attack clip. Real contact is resolved when the timer expires. The phase-two columns apply to story actors after their accelerated state starts.

**Example.** On Keeper with Standard timing, a full-length blue tell takes 720 ms. A press around 610 ms into that tell leaves 110 ms to impact and fits the 150 ms interval. Pressing right as the blue cue appears spends the parry window too early. Holding afterwards still lets the blue hit through. A slowed attacker or a hit-stop changes the wall-clock time. Follow the cue.

### What happens on contact

1. If Kesara is down, or the attack is beyond the enemy’s range plus 0.56 m, or the sight check fails, no hit lands. During the perfect portion of a dodge the game tests the position at the start of that dodge.
2. A qualifying dodge calls Ghost-Step even against red. Remaining ordinary invulnerability can still prevent damage after that timing window has passed.
3. With a live deflect interval, gold and blue consume the protection, produce sparks and a clang, deduct no player Sha-Chi and start 50 ms of hit-stop at the default intensity. A normal parry gives 0.83 s of counter opportunity. A surviving blue foe triggers the Ghost-Step variant. A lethal blue deflect uses the ordinary reward branch.
4. A held shield can pay 18 guard to stop gold. Otherwise the hit reduces HP by the oath-adjusted amount, removes up to 14 guard, interrupts the current action and queued action, ends the hit streak, stuns for 0.28 s and grants 0.53 s of invulnerability. At zero HP the defeat sequence starts.

### Dodge and Ghost-Step

Press Space with a direction or move with left Shift. A neutral Space press takes the hero backward from his facing. The move lasts 0.382 s with 0.252 s of ordinary invulnerability, a 0.475 s cooldown and a `Roll` playback rate of 3.41. Speed starts near 12 m/s and declines as `12 × (1 − elapsed / 0.382)`. The ideal unobstructed integral is about 2.29 m. The actual displacement is discretized and collision limited.

A perfect dodge, a surviving blue deflect or a valid Shadow Strike leaves a translucent cyan pose behind for 0.30 s. The preferred landing point lies 1.5 m behind the enemy, along the negative of its facing direction. If blocked, the game tests offsets of +0.44, −0.44, +0.96, −0.96, +1.5 and −1.5 radians, in order. If every offset fails, the hero keeps his current position.

Ghost-Step faces the attacker, grants 0.51 s of invulnerability and 0.79 s of counter opportunity, awards 17 Essence, clears the move and buffer, and slows that attacker to 25% for 0.5 s. Locking that same foe also brings the camera yaw round. Other attackers remain active. After a ghost against one member of an ambush, locate the second cue before committing to a slow cut.

[Back to contents](#contents)

---

## 06 Weapons, combos and damage calculations

Weapon slots are available immediately. Each one has its own stored tier. Swapping changes the equipped hand geometry, color, trail, reach, animation selection and attack values. A tier affects damage, posture and mystic scaling. It does not change the base move duration. The table lists the starting values before gifts or infusion.

| Slot and weapon | Style | Attack | Break | Reach m | Half-angle rad | Essence | Clip speed | Surge |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 · Sanguine Katana | Vermilion current | 21 | 20 | 2.53 | 1.26 | 13 | 1.48× | Blood moon |
| 2 · Twin Shadow Blades | Silk & smoke | 13 | 12 | 2.19 | 1.42 | 17 | 1.6× | Five shadows |
| 3 · Moon Odachi | Falling mountain | 34 | 39 | 3.12 | 1.96 | 14 | 1.35× | Mountain cleaver |
| 4 · Spirit Spear | Coiling dragon | 19 | 25 | 3.93 | 0.81 | 12 | 1.42× | Dragon wheel |

| Weapon | Base color | Length parameter | Width parameter | Full light sector | Tactical use |
| --- | --- | --- | --- | --- | --- |
| Sanguine Katana | `#ff4c35` | 1.1 | 0.046 | 144.39° | Use the counter window for the 1.91× multiplier. Blood moon also heals. |
| Twin Shadow Blades | `#46e4da` | 0.73 | 0.04 | 162.72° | Stay close through both beats. Rapid Essence gain rewards connecting the full attack. |
| Moon Odachi | `#ffb649` | 1.49 | 0.101 | 224.6° | A large sector and high posture output reward a committed opening. |
| Spirit Spear | `#b39aff` | 1.95 | 0.051 | 92.82° | Aim the narrow thrusts. The fourth cut and breaker spin can catch foes on opposite sides. |

### Animation order

| Weapon | Cut 1 | Cut 2 | Cut 3 | Cut 4 | Surge clip |
| --- | --- | --- | --- | --- | --- |
| Sanguine Katana | `Sword_Regular_A` | `Sword_Regular_B` | `Sword_Dash` | `Sword_Regular_C` | `Sword_Regular_C` |
| Twin Shadow Blades | `Sword_Regular_B` | `Punch_Cross` | `Sword_Regular_A` | `Melee_Hook` | `Sword_Regular_Combo` |
| Moon Odachi | `Sword_Attack` | `Sword_Regular_C` | `Sword_Regular_B` | `Sword_Heavy_Combo` | `Sword_Heavy_Combo` |
| Spirit Spear | `Sword_Dash` | `Punch_Cross` | `Sword_Attack` | `Sword_Regular_C` | `Sword_Attack` |

Breakers alternate `Sword_Regular_C` and `Sword_Attack`. A non-heavy strike resets that alternating sequence. The controller selects logical strike timing separately from the length of the source animation. This is why a visible flourish does not continue dealing damage after the trail closes.

### Active strike frames in milliseconds

For ordinary strikes the active interval is 29.0% through 68.8% of total duration. The fourth swift cut takes 1.24 times the base interval. A breaker takes 1.37 times the base interval. The active interval includes both endpoints. Input and simulation sample time in steps, so a screen recording may differ by a frame.

| Weapon | Move | Total ms | Active start | Active end | Recovery ms |
| --- | --- | --- | --- | --- | --- |
| Sanguine Katana | Swift 1–3 | 340 | 98.6 | 233.92 | 106.08 |
| Sanguine Katana | Swift 4 | 421.6 | 122.26 | 290.06 | 131.54 |
| Sanguine Katana | Breaker | 465.8 | 135.08 | 320.47 | 145.33 |
| Twin Shadow Blades | Swift 1–3 | 239 | 69.31 | 164.43 | 74.57 |
| Twin Shadow Blades | Swift 4 | 296.36 | 85.94 | 203.9 | 92.46 |
| Twin Shadow Blades | Breaker | 327.43 | 94.95 | 225.27 | 102.16 |
| Moon Odachi | Swift 1–3 | 530 | 153.7 | 364.64 | 165.36 |
| Moon Odachi | Swift 4 | 657.2 | 190.59 | 452.15 | 205.05 |
| Moon Odachi | Breaker | 726.1 | 210.57 | 499.56 | 226.54 |
| Spirit Spear | Swift 1–3 | 390 | 113.1 | 268.32 | 121.68 |
| Spirit Spear | Swift 4 | 483.6 | 140.24 | 332.72 | 150.88 |
| Spirit Spear | Breaker | 534.3 | 154.95 | 367.6 | 166.7 |
| Any | Surge | 685 | 198.65 | 471.28 | 213.72 |
| Any | Finisher | 860 | 290 | 540 | 320 |

### Chain, cancel and targeting rules

- A swift request advances the four-step sequence. A 0.91 s timer keeps the sequence alive between attack starts. The fourth cut cycles back to the first. A missed cut still advances the attack sequence. The separate hit streak counts landed beats and times out after 2.4 s.
- A normal queued action is accepted when less than 0.21 s remains in the existing move. Its buffer lasts 0.245 s. The buffer holds one action. A later accepted request can replace an earlier one.
- A landed swift attack opens a 0.48 s heavy follow-up. RMB inside that interval or with Shift held requests a breaker unless a nearby incoming tell is already inside the perfect interval plus 20 ms. That priority check looks for a foe nearer than its attack range plus 1.2 m. The extra 20 ms only changes input routing. It does not extend the real deflect window or let you parry red.
- A woven breaker during a swift strike can stay buffered for the remaining move duration plus 0.08 s. A direct `B` follows the usual action rules. A breaker requires at least 14 Sha-Chi and spends that amount when it starts.
- Deflect or dodge can cancel recovery after the active end. Neither can be relied on to interrupt the startup or active interval. A successful defensive cancel clears the pending combat action. A weapon swap before the active end is deferred. Repeated swaps during the restoration cooldown change the weapon without awarding more guard.
- The startup picks the nearest living opponent within about 3.5 m and then checks visibility. A blocked nearest target can leave the move unassisted. A camera lock does not force this selection. During the first 120 ms, movement approaches 1.4 m via `u²(3 − 2u)` with `u = clamp(elapsed / 0.12, 0, 1)`. A target already closer does not push the hero back.
- A moving weapon checks horizontal range, sight and the angle from the hero. Normal cuts use the listed half-angle. A breaker generally uses 1.98 radians. The spear’s fourth swing, spear breaker and all surges use full radial coverage. A target can only take one hit per beat. Twin swift attacks use two beats, twin surges five, twin breakers one. Each divides the listed power, posture and eligible Essence by the number of beats.
- The active hit test and trail share the interval. Multi-hit attacks clear the per-beat hit set when the beat changes. An enemy leaving the radius midway can receive only part of the total. A physical weapon model’s length alone does not determine the hit test.

### Damage formula

Take `A`, `P` and `M` from the current tier’s attack, break and magic. `b` is the number of Bronze edge boons. All multipliers below operate on an eligible connected target. The game uses floating-point HP internally.

```text
fourth = 1.43 if the stored step is 3, otherwise 1
counter = 1.91 for a counter katana attack, 1.46 for other counters, otherwise 1
bonus = fourth × counter
powerFactor = 1 for swift, 1.45 for breaker, or the weapon's surge factor
postureFactor = 1 for swift, 2.38 for breaker, 2.7 for surge
fire = 11 × M if infusion is active at contact, otherwise 0
HP per beat = ((A × powerFactor × bonus + fire) / beatCount) × (1 + 0.14 × b)
posture per beat = P × postureFactor × bonus / beatCount
Essence per eligible target per beat = weapon Essence / beatCount
```

A counter is sampled when the attack is created. The fourth-step multiplier reads the stored step. A surge started while the next swift index is 3 can therefore inherit that bonus. Fire is additive before the Bronze edge multiplier. Bronze edge modifies HP damage in the shared damage routine, including magic. It does not modify posture. Surges do not return ordinary per-hit Essence.

**Worked example.** On one target with enough HP and guard to survive, an unupgraded katana’s four full cuts total `21 × (3 + 1.43) = 93.03` HP and `20 × 4.43 = 88.6` posture. They yield 52 Essence. Three ordinary cuts followed by a breaker would instead total 93.45 HP and 107.6 posture, return 52 Essence and cost 14 guard. A single normal parry plus two katana cuts gives at least 93 posture damage before counter bonuses if both land. The first ordinary Keeper swift has only 76 posture, so watch for the break before pressing another attack.

### Phantom style and executions

| Surge | Radius m | HP factor | Base HP total | Base posture | Beats | Extra behavior |
| --- | --- | --- | --- | --- | --- | --- |
| Blood moon | 5 | 3.7 | 77.7 | 54 | 1 | Heals up to 19 once, even on a miss once the strike activates. |
| Five shadows | 4 | 5.3 | 68.9 | 32.4 | 5 | Five timed contacts with expanding ring effects. |
| Mountain cleaver | 5.8 | 3.35 | 113.9 | 105.3 | 1 | High single-beat damage and posture. |
| Dragon wheel | 6 | 3.85 | 73.15 | 67.5 | 1 | Longest radial reach, with an actor spin. |

Middle click or `L` checks for the nearest broken enemy within 3.86 m before checking Essence. This target can differ from your lock. The free execution uses `Sword_Heavy_Combo` at 1.54×, reserves 0.86 s, grants 1.01 s of invulnerability, and hits the selected target for its remaining HP plus one and 100 posture. It requests 65 ms of hit-stop. The execution branch hits only its selected enemy and skips the regular sector test.

If no broken target qualifies, the same button requires 55 Essence and grants 0.45 s of invulnerability for the surge. The surge animation lasts 0.685 s. The listed totals assume a fresh, uninfused tier-I attack without counter, fourth-step or boon multipliers. Heavy attacks, surges and fourth cuts request 58 ms of hit-stop on the final beat. Overlapping freezes take the larger remaining value. The hit-stop slider scales these durations.

**Supply containers.** Strike destructible crates and barrels to recover up to 7 Essence and 9 guard each. Their check uses distance and, outside a surge, a 1.9-radian half-angle. They hide and record a temporary broken key. These supplies are separate from the 30 treasure chests that open with `G` and feed the permanent material inventory.

[Back to contents](#contents)

---

## 07 Mystic arts and combat tactics

| Key and art | Cooldown | Target and lifetime | Effect at 1.00 scaling |
| --- | --- | --- | --- |
| Q · Crimson Crescent | 5 s | A forward wave moving at 18 m/s for 0.69 s. Nominal travel 12.42 m. | 41 HP and 43 posture to each eligible foe once. Radius 2.13 m from the moving center. |
| E · Shadow Strike | 8 s | Visible focus within 13 m. A failed target check does not start cooldown. | Ghost-Step, 49 HP, 38 posture and a heavy impact. |
| R · Thunderfire | 13 s | Self. Seven seconds of active infusion, leaving a nominal six-second gap. | Adds 11 HP damage to a complete eligible melee strike before gifts. |

Each art uses its own cooldown. A normal cast sets `Spell_Simple_Shoot` at 1.42× with a 0.364 s action. Shadow Strike immediately invokes Ghost-Step, which clears that action. Using an art releases held guard and initial deflect protection. Q records magic scaling at launch, follows terrain and expires on a blocking surface. It creates successive crimson rings approximately every 48 ms and tracks enemies already struck. Q scales HP with magic and holds posture at 43. E scales both values. R samples the attack’s weapon scaling at impact and changes the effect color to fire.

When a live lock exists it is the preferred art focus. Otherwise the controller looks for the nearest enemy within 13 m. Q can also fire along the camera yaw without a target. A distant lock can make E fail even if a closer enemy is present. Cycle or release the lock and try again.

### Practical sequences

- **Against a swift foe** — Let a gold attack approach, tap deflect, then attempt one counter cut. Check the posture bar before spending 14 guard. Execute if it has already emptied.
- **Against a heavy** — Wait through the opening blue tell. A perfect deflect, a close odachi breaker and a finisher can be safer than a long light chain. Keep an escape ready for the following red.
- **Against a beast** — Start with lateral space. The first attack is red. Use the perfect dodge to get behind it, then hit during the slow. A monster’s lack of a visible sword does not remove its reach.
- **Against an elite** — The first blue is followed by two red attacks. Save the second dodge. An early long animation can leave you exposed to the next red. Use Q from outside the tell radius.
- **Against two opponents** — Bring both into view. Use the spear’s circular attacks or a ranged wave to hit both. Watch for separate timers. Defeating the first grants healing. The mission reward waits for the second.
- **For Essence** — A complete four-input twin sequence on a surviving foe awards up to 68 Essence. Four katana cuts give 52. A supply container, a parry or another clean hit can bridge the difference.
- **For recovery** — Switch to another slot when guard is low. Do not hold RMB between engagements if you want regeneration. A lit shrine restores the main survival resources outside combat.

[Back to contents](#contents)

---

## 08 Arsenal economy and upgrades

Open `I` while playing. The Arsenal shows your stocks, all four weapon cards, their stats and the next tempering cost. Select a weapon to equip it or temper its card. Tempering the currently equipped weapon also rebuilds the visible hand attachment. The Equip and Temper buttons are disabled while a move is in progress. If an attack was active when you opened the menu, resume and let the move finish. The upgrade command checks the price of the next tier, ensures all three resources are present, increments that weapon’s stored level, subtracts the exact amounts and saves. There is no requirement to stand beside a shrine. No respec, refund or shared tier is supplied.

On-screen tiers run I through IV. The save stores 0 through 3. Attack is `round(base × (1 + 0.19 × level))`, break is `round(base × (1 + 0.24 × level))` and magic is `1 + 0.21 × level`. Each upgrade adds a small glowing gem to the weapon. The metal edge intensity multiplier is `1.35 + 0.96 × level`. Tier scaling does not increase Essence per cut.

| Upgrade | Blackstone Shards | Sha-Chi Amber | Ancient Seals | Cumulative Shards / Amber / Seals |
| --- | --- | --- | --- | --- |
| 1 → 2 | 2 | 1 | 0 | 2 / 1 / 0 |
| 2 → 3 | 3 | 2 | 1 | 5 / 3 / 1 |
| 3 → 4 | 5 | 3 | 2 | 10 / 6 / 3 |

| Weapon | Tier | Attack | Break | Magic | Q damage | E damage | E posture | R added HP damage |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Sanguine Katana | 1 | 21 | 20 | 1.00× | 41 | 49 | 38 | 11 |
| Sanguine Katana | 2 | 25 | 25 | 1.21× | 49.61 | 59.29 | 45.98 | 13.31 |
| Sanguine Katana | 3 | 29 | 30 | 1.42× | 58.22 | 69.58 | 53.96 | 15.62 |
| Sanguine Katana | 4 | 33 | 34 | 1.63× | 66.83 | 79.87 | 61.94 | 17.93 |
| Twin Shadow Blades | 1 | 13 | 12 | 1.00× | 41 | 49 | 38 | 11 |
| Twin Shadow Blades | 2 | 15 | 15 | 1.21× | 49.61 | 59.29 | 45.98 | 13.31 |
| Twin Shadow Blades | 3 | 18 | 18 | 1.42× | 58.22 | 69.58 | 53.96 | 15.62 |
| Twin Shadow Blades | 4 | 20 | 21 | 1.63× | 66.83 | 79.87 | 61.94 | 17.93 |
| Moon Odachi | 1 | 34 | 39 | 1.00× | 41 | 49 | 38 | 11 |
| Moon Odachi | 2 | 40 | 48 | 1.21× | 49.61 | 59.29 | 45.98 | 13.31 |
| Moon Odachi | 3 | 47 | 58 | 1.42× | 58.22 | 69.58 | 53.96 | 15.62 |
| Moon Odachi | 4 | 53 | 67 | 1.63× | 66.83 | 79.87 | 61.94 | 17.93 |
| Spirit Spear | 1 | 19 | 25 | 1.00× | 41 | 49 | 38 | 11 |
| Spirit Spear | 2 | 23 | 31 | 1.21× | 49.61 | 59.29 | 45.98 | 13.31 |
| Spirit Spear | 3 | 26 | 37 | 1.42× | 58.22 | 69.58 | 53.96 | 15.62 |
| Spirit Spear | 4 | 30 | 43 | 1.63× | 66.83 | 79.87 | 61.94 | 17.93 |

### Every one-time source

| Source | Count | Each in bag order | All Shards | All Amber | All Seals |
| --- | --- | --- | --- | --- | --- |
| Story seals | 10 | 2 / 1 / 1 | 20 | 10 | 10 |
| Regular patrols | 50 | 1 / 1 / 0 | 50 | 50 | 0 |
| Memories | 20 | 1 / 1 / 0 | 20 | 20 | 0 |
| Hunts | 10 | 3 / 2 / 1 | 30 | 20 | 10 |
| Ambush shrines | 10 | 3 / 2 / 1 | 30 | 20 | 10 |
| Hunter’s coffers | 10 | 3 / 2 / 1 | 30 | 20 | 10 |
| Sealed offerings | 10 | 3 / 2 / 1 | 30 | 20 | 10 |
| Pilgrim’s caches | 10 | 2 / 1 / 0 | 20 | 10 | 0 |
| Total available | — | — | 230 | 170 | 50 |
| Four weapons to IV | 12 tempers | — | 40 | 24 | 12 |
| Remaining after all tempers | — | — | 190 | 146 | 38 |

These are theoretical totals for a single campaign in which you collect each reward exactly once. “Ancient Seals” in the bag are crafting material. The ten narrative seals in the tracker measure chapter progression. Spending a material seal cannot undo story progress.

**Efficient first route.** Take the opening cache and buy tier II. A single hunter’s coffer, sealed offering or completed side mission then provides exactly the next 3 / 2 / 1. To pay the final 5 / 3 / 2, combine another 3 / 2 / 1 reward with a story victory. This ignores other incidental drops and shows the minimum recipe. You may use any matching reward.

**Build suggestions.** For a counter-focused run, invest first in the katana, then use the odachi to pressure high posture. For ambushes, prioritize spear reach and keep twins ready for Essence. For an easier learning run, combine Apprentice with Forgiving and choose survivability at the first gift. For demanding play, combine Unforgiving with Master and reduce camera assistance.

[Back to contents](#contents)

---

## 09 Enemy behavior and difficulty

| Archetype | HP | Posture | Pursuit m/s | Range m | Scale | Weapon | Repeating cue order |
| --- | --- | --- | --- | --- | --- | --- | --- |
| swift | 88 | 76 | 3.64 | 2.25 | 1 | Twin Shadow Blades | gold → blue → red → gold |
| heavy | 151 | 132 | 2.24 | 3.2 | 1.14 | Moon Odachi | blue → red → gold → blue |
| beast | 188 | 106 | 3.12 | 2.98 | 1.29 | Hidden | red → gold → blue → gold |
| elite | 225 | 144 | 3.51 | 3.38 | 1.16 | Spirit Spear | blue → red → red → gold → blue |

| Archetype | Starts tell within | Contact limit | Recovery normal / late | Source clip array |
| --- | --- | --- | --- | --- |
| swift | 1.8 m | 2.81 m | 0.75 / 0.39 s | `Sword_Regular_A`, `Sword_Regular_B`, `Sword_Dash` |
| heavy | 2.75 m | 3.76 m | 0.96 / 0.60 s | `Sword_Regular_C`, `Sword_Attack` |
| beast | 2.53 m | 3.54 m | 0.75 / 0.39 s | `Zombie_Scratch`, `Melee_Hook`, `Sword_Dash` |
| elite | 2.93 m | 3.94 m | 0.75 / 0.39 s | `Sword_Attack`, `Sword_Dash`, `Sword_Regular_B` |

### How a fight is populated

1. Check all 60 fixed encounter records. Skip resolved records. A story record is eligible only when its ID equals the current chapter. Mount eligible actors at or inside 47 m of their anchor. Remove a living actor beyond 61 m from the player. Dead actors normally stay for a 1.3 s fall.
2. A regular patrol’s idle target moves along Z by `4.27 × sin(0.76 × elapsed + recordID)` around its anchor. It walks towards that target at 1.5 m/s when over 0.46 m away. The period is about 8.27 s. These are moving individual patrols. The map shows their centers.
3. Outside trial mode, an unresolved side event within 13 m immediately spawns its group and alerts it. A hunt has one beast. An ambush has an elite and a swift ally 2.35 m farther south. Existing actors with the same side ID suppress a duplicate spawn.
4. A normal actor alerts at less than 13.5 m with a clear line of sight. The course is interrupted. Automatic assist can lock on. Beyond 24 m the foe drops alert and hides its cue. Backing away beyond unloading distance can reset the unresolved fight.
5. During pursuit enemies try to separate when closer than 1.15 m. Movement below 0.39 m/s progress prompts a second attempt angled 1.22 radians aside. The controller uses local obstacles. It does not compute a complete combat navigation mesh.
6. The foe enters a windup once near enough, facing the player with a clear approach. The next pattern symbol determines the warning and timer. A short playback and shrinking cue lead to contact, recovery and then the next pursuit or tell. The clip array cycles separately using the incremented step.
7. Every damaging hit sets a 2.9 s delay before enemy guard can regenerate at 8 per second. Reaching zero posture starts a 2.85 s break, hides the cue and plays knockback. If no execution or kill occurs, the enemy refills its posture and receives a 0.42 s wait.
8. Below half HP, a surviving story actor enters its faster phase on a damage event that does not itself start a fresh break. The windup multiplier becomes 0.85, recovery shortens and a red ring appears. A lethal strike resolves before those branches.

### Enemy stat calculation

Use `baseBoost = 1` for a patrol, `1.25` for side enemies or `1.43 + 0.123 × storyID` for story opponents. Multiply by `1 + 0.15 × roundIndex` for the endless trial. The first trial round uses index zero. In ordinary play that multiplier is 1. Story visual scale adds 0.055 to the archetype and its weapon uses cosmetic level 2. Beast weapons are hidden.

```text
maximum HP = ceil(archetype HP × boost × oath factor)
maximum posture = ceil(archetype guard × sqrt(boost) × oath factor)
incoming damage = cue base damage × oath damage factor
```

| Encounter | Archetype | Apprentice HP / guard | Keeper HP / guard | Unforgiving HP / guard |
| --- | --- | --- | --- | --- |
| Patrol | swift | 67 / 58 | 88 / 76 | 108 / 93 |
| Patrol | heavy | 115 / 101 | 151 / 132 | 185 / 162 |
| Patrol | beast | 143 / 81 | 188 / 106 | 230 / 130 |
| Patrol | elite | 171 / 110 | 225 / 144 | 275 / 176 |
| Side event | swift | 84 / 65 | 110 / 85 | 135 / 104 |
| Side event | beast | 179 / 91 | 235 / 119 | 287 / 145 |
| Side event | elite | 214 / 123 | 282 / 161 | 344 / 197 |

An enemy’s appearance and archetype are separate. A horned model can use elite spear logic in one encounter and beast logic in another. Use the cue order and the visible weapon to identify how to respond.

[Back to contents](#contents)

---

## 10 Exploration, map and checkpoints

The playable province covers 100 km², from −5000 to +5000 on both horizontal axes. North decreases Z. South increases Z. East increases X and west decreases X. Height is Y. This handbook uses **X, Z** for navigation. In Three.js a vector is ordered X, Y, Z. Supplying these numbers in the wrong order can place an object underground.

Open `M` for a north-up map drawn on a 940 × 940 internal canvas. Each grid cell measures 1 km square. The midpoint is `470, 470`. Convert `X` and `Z` separately using `470 + 0.094 × coordinate`. For a resized canvas, use the fraction across or down, subtract 0.5 and multiply by 10,000. At the start, the player appears near the lower center.

| Map mark | Meaning | What to do |
| --- | --- | --- |
| White arrow | Player position and camera yaw | Rotate the view to align travel. Character facing can differ. |
| Pale cream / muted tan dot | Discovered / undiscovered landmark | Hover to see the name. Visit within 72 m to unlock the field note. |
| Bright jade / muted teal diamond | Lit / unlit checkpoint | Select a lit diamond and use Travel to shrine outside combat. |
| Small gold ring | Unclaimed memory | Walk within 3.35 m while safe. The ring vanishes on collection. |
| Small red dot | Unresolved regular patrol anchor | Expect the living enemy a few metres away. |
| Large orange ring | Current story encounter | Only the current ordered seal is active. |
| Large white ring | Manual pin | Use Windstep, remove the pin or select a new destination. |
| Horizontal blue band | River around Z = 0 | Cross on a bridge. |
| Road lines | Travel network | Use as a guide when approaching alleys, bends and ruins. |

### Destination selection and Windstep

Hover or click near a landmark to select the first site within 210 m. A shrine within 132 m takes click priority. An empty map position pins wild ground. The displayed label may refer to the nearby landmark even when the destination is the shrine. An unlocked field note is tied to a visit. Use the journal’s **Track mission** for a particular hunt or ambush. The list is sorted by current straight-line distance. Chests have a separate total. They do not appear as individually trackable journal missions.

Objective priority is manual pin, then current seal, then nearest unrecovered memory, then the first shrine. A normal point pin clears within 1.25 m. Mission pins clear at victory when the defeated anchor is within 5 m of the pin. A shrine warp clears the pin. A stale pin can hide the next story destination, so check the map before following a surprising route.

Press `T` while free and out of combat. The game projects both endpoints onto nearby road segments and searches its graph by cumulative horizontal distance. It appends the actual destination after the last projected point. Arrival within 0.82 m advances the waypoint. The camera rotates partway towards each next waypoint. Steering, pressing `T` again, requesting an attack, opening a menu or triggering a fight stops the course. If repeated updates fail to progress by more than 0.08 m, the stuck counter trips after 55 calls. Walk around the obstruction and restart. A straight-line HUD distance will usually be shorter than the road route.

**Movement speeds** are 7.13 m/s free, 4.83 m/s engaged, 1.65 m/s while shielding and 31 m/s on a clear Windstep route. Diagonals normalize. The 10,052 m scripted main-road distance divided by 31 is about 324 seconds of pure ideal travel. It excludes fights, steering, pauses, detours and interactions. It is not a campaign completion estimate.

### Proximity and interaction order

| Event | Range | Trigger and persistence |
| --- | --- | --- |
| Place title | 178 m | Nearest landmark, otherwise High country. |
| Landmark discovered | 72 m | Saves the site index, including during combat. |
| Contact visible | 29 m | Nearest contact mounts as Tavi or Nila and faces the player. |
| Side group | 13 m | Automatic. Unfinished groups can return. |
| Shrine | 5.5 m | Lit or newly selected outside combat. Changes checkpoint and restores HP and guard. |
| Memory | 3.35 m | Automatic while safe. Adds the memory, +3 max HP, +15 healing and 1 / 1 / 0. |
| Talk | 2.95 m | Press G. The line stays for about 5.8 s. |
| Treasure | 2.87 m | Press G. Permanent loot and recorded chest ID. |
| Ordinary pin | 1.25 m | Auto-clear when reached. |

When pressing `G`, an unopened chest takes priority over a contact, and a contact takes priority over resting. If you cannot rest, move away from the contact towards the shrine’s center. A bell is a visual guide. The shrine bell sits about 2.95 m west of its logical point. In the atlas the logical point is the one used by the interaction check.

The active checkpoint changes when an eligible shrine is entered outside combat. A previously lit but different shrine also becomes current when approached. Returning to the same current shrine may require `G` to heal. The map has a **Clear pin** button. Map travel is limited to lit shrines, outside active combat and outside the trial. It starts a fresh combat state at the selected checkpoint. Defeat leads to a retry screen after about 1.15 s. Use **Try again** for a checkpoint restart. No materials are charged.

[Back to contents](#contents)

---

## 11 Gifts, endings and completion rules

This section gives the mechanical consequences without the final story text. After story wins four and eight, a card called **Keep one memory** lets you choose one boon for the remainder of this journey. A boon is independent of the twenty collectible memories. The same boon may be chosen twice. Each selection fills vitality. The game saves choices so that a missing required choice can be shown again on Continue.

| Gift | Stored value | One selection | Two selections |
| --- | --- | --- | --- |
| Bronze edge | 0 | +14% HP damage in the common damage path. | +28% total, additive. |
| Deep well | 1 | +30 current Essence on choice, capped at 100. Start resets with 30. | Start resets with 60, enough for an immediate surge. |
| Red thread | 2 | +25 maximum HP. | +50 maximum HP. With twenty memories, 210 total. |

After the tenth story fight, a required choice records one ending and unlocks free roaming and **Endless trial** at the title. Both choices preserve access to the same combat systems in free roam. To record the other ending using the normal game interface, begin another journey, finish the seals again and make the other choice. Choosing a fresh oath replaces the current world progress. The ending history and shared record remain.

**Endless trial.** The hero returns to the starting street at `0, 4648`. The opponent starts at `0, 4640`. Each round uses the story roster in order, with `defeatedCount modulo 10` choosing the next actor. The stat multiplier keeps growing even after the roster wraps. A win heals 18 and schedules the next opponent after 1.6 s. Only the initial trial reset gives a fresh combat state. Each new duel moves the player back to the starting point. Moving more than 19 m away also returns the player to that street. There are no campaign pickups, newly earned mission rewards or normal road encounters during the trial. The mode uses current equipment, gifts and oath. It shares the campaign’s stored gear state. Trial defeat displays the number of keepers defeated and a retry begins at round one.

**Completion checklist for one province**

- [ ] Release 10 story seals, choose 2 boons and record the current ending.
- [ ] Defeat 50 distinct patrols. The campaign `kills` array reaches 60 including story IDs.
- [ ] Complete 10 hunts and 10 ambushes. Both members of an ambush must fall.
- [ ] Open 30 chests and collect 20 memories.
- [ ] Light 30 shrines including the one available at the start.
- [ ] Visit all 100 landmarks and read their field notes.
- [ ] Temper all 4 weapons to tier IV. The saved levels should be `[3, 3, 3, 3]`.
- [ ] Optional personal goals include listening to the 10 contact lines, starting a trial and recording the other ending on a second journey. Contact conversations have no dedicated completion counter.

> **Spoilers begin here.** The next chapters identify every opponent, location, hidden chest, memory and final decision. Skip to [Settings and camera](#19-settings-and-camera) for system configuration and development material.

[Back to contents](#contents)

---

## 12 Campaign walkthrough and story encounters

Read the tables together. `S01` means the first story fight, `H01` the first shrine, `L096` a landmark, `P41` a patrol, `M01` a memory, `J01` a side quest and `C01` a chest. These labels are handbook references for searching this file. The first ten shrines follow story order. Their distances to their paired fights vary. Use the coordinates when you need the exact point.

The cumulative route column comes from the release’s collision-enabled main-road simulation, with enemies excluded. These are travelled ground-plan metres from the opening shrine. Each row’s HP / guard uses the actual story boost and difficulty. The active chapter and fixed foe ID start at zero.

| Seal | Foe | Nearest landmark | X, Z | Y m | Checkpoint | Route m |
| --- | --- | --- | --- | --- | --- | --- |
| S01 | Salt impression | L096 · Loom Village | 0, 4516 | 91.15 | H01 | 132 |
| S02 | Rahu of the Kiln | L086 · Kiln of Names | 380, 3768 | 74.18 | H02 | 989 |
| S03 | Nila, the Vowkeeper | L076 · Weaver’s Cut | 140, 2592 | 137.09 | H03 | 2199 |
| S04 | The Briar Ox | L066 · Copper Steps | -404, 1584 | 51.83 | H04 | 3388 |
| S05 | Marshal Dara | L056 · Bridge of Vows | 0, 404 | 74.66 | H05 | 4644 |
| S06 | The Glass Widow | L046 · North Bank | -172, -372 | 5.25 | H06 | 5447 |
| S07 | Irav, Hollow Monk | L036 · Widow’s Reach | -416, -1352 | 23.54 | H07 | 6473 |
| S08 | Master Vey | L026 · Hall of Hands | 48, -2304 | 88.56 | H08 | 7538 |
| S09 | The Storm Eater | L016 · Cinder Palace | 404, -3496 | 100.5 | H09 | 8806 |
| S10 | Regent Sova | L006 · Crown Sluice | 104, -4696 | 101.18 | H10 | 10052 |

| Seal | Type | Rig | Boost | Apprentice HP / guard | Keeper HP / guard | Unforgiving HP / guard |
| --- | --- | --- | --- | --- | --- | --- |
| S01 | swift | Vey | 1.43 | 96 / 70 | 126 / 91 | 154 / 111 |
| S02 | beast | Rahu | 1.553 | 222 / 101 | 292 / 133 | 357 / 162 |
| S03 | swift | Nila | 1.676 | 113 / 75 | 148 / 99 | 180 / 121 |
| S04 | beast | Thorn | 1.799 | 258 / 109 | 339 / 143 | 413 / 174 |
| S05 | heavy | Vey | 1.922 | 221 / 140 | 291 / 183 | 355 / 224 |
| S06 | beast | Thorn | 2.045 | 293 / 116 | 385 / 152 | 470 / 185 |
| S07 | elite | Rahu | 2.168 | 371 / 162 | 488 / 213 | 596 / 259 |
| S08 | elite | Vey | 2.291 | 392 / 166 | 516 / 218 | 629 / 266 |
| S09 | elite | Storm | 2.414 | 413 / 171 | 544 / 224 | 663 / 273 |
| S10 | elite | Sova | 2.537 | 434 / 175 | 571 / 230 | 697 / 280 |

### S01 · Salt impression

*Journal objective* — The lake has learned Vey’s first lesson. Turn aside the copy’s blade at Loom Village.

**Approach.** From H01 at 0, 4648, the fight is 132.0 m away in a straight line. The pattern repeats gold → blue → red → gold. Meet Tavi and collect C03 first. The intervening patrol P41 uses the same cue family. Keep the opening slim by staying in the road until the copy has fallen.

**Nearby records.** J01 The ember hound and J02 Knives at the well. Treasure references C01 through C03. Contact 01 is listed below.

### S02 · Rahu of the Kiln

*Journal objective* — A kiln demon feeds on the names in the clay. Seek its furnace at the Kiln of Names.

**Approach.** From H02 at 348, 3816, the fight is 57.7 m away in a straight line. The pattern repeats red → gold → blue → gold. The horned keeper opens red. Draw out the dodge, get behind the beast and break guard with the odachi. Avoid chaining through the second warning.

**Nearby records.** J03 An empty kiln and J04 Broken porcelain. Treasure references C04 through C06. Contact 02 is listed below.

### S03 · Nila, the Vowkeeper

*Journal objective* — Nila vowed to guard the weavers. She has forgotten whom the vow protects.

**Approach.** From H03 at 160, 2644, the fight is 55.7 m away in a straight line. The pattern repeats gold → blue → red → gold. The third seal uses a fast blade pattern. Stay near the middle of the street. A gold deflect can make more posture progress than chasing a retreating figure.

**Nearby records.** J05 Thorns of silk and J06 The final spool. Treasure references C07 through C09. Contact 03 is listed below.

### S04 · The Briar Ox

*Journal objective* — At Copper Steps, a beast has grown antlers from the needles of forgotten tailors.

**Approach.** From H04 at -396, 1640, the fight is 56.6 m away in a straight line. The pattern repeats red → gold → blue → gold. The antlered beast opens red again. Expect extra life, then shorter tells after half. Take the first boon and read the passage before the river approach.

**Nearby records.** J07 The iron hart and J08 Ink on copper. Treasure references C10 through C12. Contact 04 is listed below.

### S05 · Marshal Dara

*Journal objective* — Dara chained a hundred empty boats together. Break his command at the Bridge of Vows.

**Approach.** From H05 at -28, 452, the fight is 55.6 m away in a straight line. The pattern repeats blue → red → gold → blue. This is the heavy story fight. Its opening blue and follow-up red reward two different responses. The next stretch needs a bridge crossing. Follow the road until safely across.

**Nearby records.** J09 The drowned ox and J10 The ferryman’s toll. Treasure references C13 through C15. Contact 05 is listed below.

### S06 · The Glass Widow

*Journal objective* — A demon repeats the oaths of the drowned. Use a crossing to reach the North Bank.

**Approach.** From H06 at -156, -320, the fight is 54.4 m away in a straight line. The pattern repeats red → gold → blue → gold. The north bank reuses the Thorn rig with a beast pattern. Re-establish the checkpoint before going far into the side alleys. Let Q hit from outside the close windup distance.

**Nearby records.** J11 River teeth and J12 A glass oath. Treasure references C16 through C18. Contact 06 is listed below.

### S07 · Irav, Hollow Monk

*Journal objective* — The old monk took a vow of silence. The bell has given him a thousand voices.

**Approach.** From H07 at -420, -1296, the fight is 56.1 m away in a straight line. The pattern repeats blue → red → red → gold → blue. Irav looks like the kiln demon, but uses elite timing. The first three colors are blue, red and red. Leave recovery room for the second red.

**Nearby records.** J13 The blind choir and J14 The silent drum. Treasure references C19 through C21. Contact 07 is listed below.

### S08 · Master Vey

*Journal objective* — Your teacher has the key to the sluice. Reach the Hall of Hands before he forgets why.

**Approach.** From H08 at 32, -2252, the fight is 54.4 m away in a straight line. The pattern repeats blue → red → red → gold → blue. The teacher carries the elite pattern. After the duel, take the second boon. The next card explains why the key matters. No input sequence is needed for the three knocks.

**Nearby records.** J15 An old promise and J16 A student returns. Treasure references C22 through C24. Contact 08 is listed below.

### S09 · The Storm Eater

*Journal objective* — Sova’s last demon will swallow the storm. Hunt it through the Cinder Palace.

**Approach.** From H09 at 392, -3440, the fight is 57.3 m away in a straight line. The pattern repeats blue → red → red → gold → blue. The wings identify the Storm rig. The controller is still an elite. Use a fixed lock if the wings obscure the range. Shorten your punish as the second phase begins.

**Nearby records.** J17 The last wing and J18 Cinder knives. Treasure references C25 through C27. Contact 09 is listed below.

### S10 · Regent Sova

*Journal objective* — At the Crown Sluice the last bell waits. Deflect the blade and roll away from the third knock.

**Approach.** From H10 at 112, -4640, the fight is 56.6 m away in a straight line. The pattern repeats blue → red → red → gold → blue. The final keeper has the highest starting HP. Watch for two red attacks after each opening blue. Guard-break execution is available here too. The ending card arrives after victory.

**Nearby records.** J19 The red collector and J20 Watch of the crown. Treasure references C28 through C30. Contact 10 is listed below.

### Dialogue and shrine contacts

The first contact coordinate is overridden by `main.js`. The other nine use the route data. The speaker prefix selects a rig. Contact lines are text notifications. These interactions are optional. Names and words below are from `legend.json`.

| Contact | X, Z | Speaker | Dialogue |
| --- | --- | --- | --- |
| 01 | 2.96, 4642.5 | Tavi | The bells took my pulse count. I measure it in raindrops now. |
| 02 | 352, 3812 | Nila | Break the clay. Our names are fired into it. |
| 03 | 164, 2640 | Tavi | I tied that red cloth around her arm myself. |
| 04 | -392, 1636 | Nila | Hold your ground until the horns dip. |
| 05 | -24, 448 | Tavi | Ten bridges cross the water. Each has a twin on the other side. |
| 06 | -152, -324 | Nila | The widow steals a voice each time the tide turns. |
| 07 | -416, -1300 | Tavi | My teacher forgot the cure. His hands still knew the work. |
| 08 | 36, -2256 | Nila | He tied the key to a cord, afraid of forgetting the lock. |
| 09 | 396, -3444 | Tavi | The winged one was a cloud before they rang the bell. |
| 10 | 116, -4644 | Nila | Three knocks. Whatever happens, listen for your sister. |

### Cards and choices shown during the campaign

**A storm for a memory · Act I, The Copper Steps.** Seven years of dry weather end. The potter’s hands no longer know their work. Ila has hidden stolen skills in her weaving. She asks Kesara to hold the steps until morning and to resist the urge to pull her out of the water.

**The river of vows · Act II, The Hall of Hands.** After the fourth victory and first boon, the woven thumbprint matches a broken cup. Kesara realizes Ila is keeping gestures safe. His teacher waits beyond the river.

**The key to the lake · Act III, The Crown Sluice.** After the eighth victory and second boon, Vey can no longer tie his cord. Kesara ties it for him. Vey has the key. Ila’s signal sounds twice, pauses and sounds once more.

**The last payment.** After the tenth victory, the canal can save the valley if one person voluntarily gives up a skill. The player must select a card. There is no timed button puzzle.

| Button | Saved value | Dawn card | Consequence in the card |
| --- | --- | --- | --- |
| Give the sword | `sword` | The first lesson | The potter remembers. Kesara cannot hold his blade properly. Ila guides his fingers and taps out the opening lesson. |
| Give the loom | `loom` | A crooked thread | Water returns. Ila loses weaving. In the school where each craft is taught twice, she holds her first crooked cloth. |

The decision changes the saved ending and final written scene. The sword sacrifice does not remove weapon controls in subsequent free roam. The loom choice does not unlock a separate crafting subsystem.

[Back to contents](#contents)

---

## 13 Story treatment and character direction

This is the narrative treatment bundled in `Story/The-Debt-of-Rain.md`. It describes the intended staging, relationships and motifs in more depth than the current short cards. Read descriptions of cinematic shots, specialized boss maneuvers, tide powers, puzzle ideas and particular environmental reactions as design direction wherever they exceed the mechanics in the combat tables. All four combat styles are available directly in this edition. There is no separate player command for the three knocks.

**Opening image**  
A young woman stands ankle-deep in a reservoir, ringing a handbell underwater. Above her, a village gets its first rain in seven years. At a potter's wheel an old man puts down his tools. He has just forgotten how to make a cup.

### The bargain

On the island of Orun, stone stairs run down into great walled reservoirs. The old bell founders discovered that water holds memory. Ask a bell for rain and the clouds give it gladly. What the rain takes in return is a memory carried in the hands. A midwife loses a knot. A mason forgets how a lintel bears weight. In prosperous years people freely surrendered small skills. Now there is a drought, and the palace collects a skill from every house each night.

The last sword school stands above the royal tank. Its pupils train in pairs so that if one forgets a movement the other can teach it back. One pair devised a private greeting, three knocks with the back of a blade. Two close together, one after a pause. No bell has ever sounded like that.

### The four people at the tank

**Kesara**, 29, the player. A former collector of unpaid water debts. He knows the names of every village he emptied of its trade. He keeps a strip of his sister's red loom cloth around his neck. His single curved sword was forged from an old sluice key. He fights with short, economical cuts and steals an opponent's rhythm with a last-instant deflection.

**Ila**, 26, Kesara's sister, a weaver and bell tuner. She has spent seven years concealing stolen skills inside the rhythm of her cloth patterns. She volunteers to become the last bell's living clapper so she can reach the memories under the lake. She asks Kesara to guard the door for one night. He thinks she wants to be rescued.

**Master Vey**, 58, their old instructor and now the masked keeper of the steps. He paid for a rainstorm with the memory of his own sword lessons. His body still repeats the choreography of every person he taught. When he fights, the lake makes wet salt copies of him. These repetitions have no separate identities. The only attack he cannot copy is a movement no one has taught him.

**Regent Sova**, 54, the last engineer who knows how to operate the old gravity-fed canals. She shut them to save the lower valley when their upper walls cracked. She has spent seven years buying time with other people's memories. She is afraid to admit that opening the gates now might work, because then she would have to answer for every year she waited.

### Act I · The Copper Steps

Kesara returns through the old school at night. A strip of red cotton leads down each flight of stairs. Rain threads through the eaves. Ila is already below the waterline. Three tolls later, her voice comes out of the stones.

> ILA — Keep them out until morning. Whatever you hear, do not pull me up.  
> KESARA — That was never my best lesson.

**Loom Village.** Tavi, a traveling medic, cannot remember how to count a pulse. He has learned to time heartbeats against falling drops. His patients include a swordsman who returned from the school made entirely of wet salt. The swordsman performs Vey’s first lesson without a single mistake. He has no idea how it ends.

**Kiln of Names.** Rahu, the horned keeper of the kiln, eats the signatures off fired clay. Kesara picks up a bowl he remembers confiscating. Only a thumbprint remains beneath the glaze. He breaks the kiln seal and carries the shard with him.

**Weaver’s Cut.** Nila guards an oath whose words she can no longer remember. She ties a thread to the sword hand of anyone who passes her. When Kesara breaks the seal, she follows his thread north.

**Copper Steps.** The Briar Ox carries a hundred tailors’ needles in its crown. Among them Kesara finds a scrap of cloth woven with the exact whorl from the bowl. Ila has been saving people one gesture at a time.

### Act II · The Hall of Hands

**Bridge of Vows.** Marshal Dara chained the river fleet together to stop a flood. His last command was to stand guard until the boats were full. Their owners forgot how to sail.

**North Bank.** Ten bridges span the river. On the far shore the Glass Widow speaks in the voices of drowned boatmen. When she speaks with Ila’s voice, Kesara listens for their greeting. The last beat comes too early.

**Widow’s Reach.** At the old drum gate, Irav the Hollow Monk answers a thousand prayers at once. The echo of the last turns into the scrape of a key against stone.

**Hall of Hands.** Vey bars the flood stair. He has tied a length of cord between two fingers because he no longer remembers how to tie it again. He offers a bargain. Leave Ila where she is and let one more district forget its trade. The lake will rise enough to save the capital.

> VEY — Tell me something. Was I a patient teacher?  
> KESARA — No. But every time I fell, you sat down beside me.

The master fights in two tempos. He tests Kesara's guard, then breaks the rhythm and sweeps the ground with his blade. A red circle on the stone means the strike cannot be parried. The player must leave its radius or time a roll through it.

With his stance broken, Vey reaches for the cord. Kesara ties it for him. The instructor opens his hand. There is a brass key inside. He has been guarding the exit from the lake, not the entrance.

### Act III · The Crown Sluice

**Cinder Palace.** The Storm Eater spreads its wings across the furnace vents. It grew from a wisp of steam into a creature that can hold an entire season of rain inside its ribs. The palace gutters start to overflow when Kesara cracks the ninth seal.

**Crown Sluice.** Sova is turning the final wheel. Every bell under the island is about to ring at once. The drought will end. In the morning nobody will remember how to plant, build, sew, or deliver a child.

Ila strikes the submerged bell twice, pauses, strikes once. Kesara hears their greeting. She is still herself. She has found a buried canal and needs him to keep Sova away from the wheel.

> SOVA — If I am wrong, a valley drowns. If you are wrong, who will be alive to forgive you?  
> KESARA — Give them their hands back. Let them choose what to build.

The regent alternates ritual blade work with expanding circles of pressure. At half strength she breaks the crown of the bell. Water climbs in columns. Her delayed last cut comes after the player thinks the sequence has ended. Returning a stored tide can shatter her stance, but the same reserve can buy a moment of healing.

### The last payment

When Sova falls to a knee, the old canal starts to open. Its wheel is too heavy for Ila to turn from beneath the water. The bell asks for one freely given skill. Kesara puts his palm against the bronze.

**Give the sword.** Kesara offers every cut he ever learned. The gate opens. A thousand hands across Orun remember their work. In the morning he cannot pick up his blade properly. Ila stands behind him, moves his fingers onto the hilt, and taps out their greeting. The last shot shows them beginning the first lesson again.

**Give the loom.** Kesara waits for Ila's answer. Her third knock is consent. She gives up weaving and the gate opens. Months later the valley is green. Kesara has turned the sword school into a house where every craft must be taught twice. Ila sits beside a new student. Between them is the first crooked length of red cloth she has made since the rain.

### Direction for the game

The island and its rites are fictional. The visual language draws on monsoon stonework, bronze casting, woven cotton and stepped reservoirs. The three acts follow a single journey through the province. Each of its hundred landmarks has a field note that can be read on the map after discovery. Twenty optional memories belong to people whose hands the bell has emptied. The quiet scenes above describe intended cinematic staging. The playable version conveys these beats through dialogue cards, combat and the ending choice. After the ending, the free-roam option lets players finish collecting these memories and face any patrols they missed.

### Visual continuity and model handoff

| Figure | Reference height | What to preserve | Current implementation |
| --- | --- | --- | --- |
| Kesara | 1.82 m | High hair knot, red scarf with two independent ends, peacock cotton and fitted bronze shoulders. | Player rig. Carries the shared animation library. |
| Ila | 1.67 m | Long separate braid, cream sleeves, loom motifs and small bronze bells. | Story voice in writing and four concept views. No Ila GLB in the manifest. |
| Vey | 1.87 m | Metal mask, green mantle, large beads and hanging rope knot. | Used for the opening copy, Dara, Master Vey and several guards and elites. |
| Sova | 1.78 m | Arched crown, embossed wheel and burgundy panels that allow movement. | Regent and some armored patrols. |
| Nila | Unspecified | Round traveling hat, cloth face wrap, blue-green robe and bronze bands. | Story duelist, swift fighters and a contact. |
| Tavi | Unspecified | Healer head covering and woven pannier. | Roadside contact. |
| Rahu | Unspecified | Kiln mask and curved horns. | Kiln beast, some hunts and the elite Irav. |
| Briar Ox / Thorn | Unspecified | Branched antlers and green spirit light. | Briar Ox, Glass Widow and several beasts. |
| Storm Eater / Storm | Unspecified | Six horns, violet plates and segmented wings. | Ninth story opponent. |

Heights are proposed art targets without headpieces. Runtime scale also uses an archetype multiplier. The four early concept folders contain separate 1024 × 1536 views. The five additional character folders contain earlier 800 × 1040 orthographic captures with weapons hidden. Check the individual filenames in the inventory. Screen-left profile means the nose points left in the image.

For a remodel, align soles, pupils and shoulders across the views. Match face spacing and major material boundaries using the front first. Preserve the back silhouette and clear space at the shoulder, ankle, neck and weapon joints. The independent concept views vary in fine fasteners and folds. Do a short walking, guarding and spinning pass before detailing cloth. The runtime material index palette explains why an external GLB viewer can display unexpected vertex colors.

[Back to contents](#contents)

---

## 14 Side missions and every treasure

Every story area has one hunt, one ambush and three chests. These are physical events. Their coordinates exist from the start and are separate from the one-at-a-time story activation rule. In the journal, select **Track mission** to set a side pin. The trigger tests distance to the event center. A visual ambush bell is offset from its trigger. The two opponents must both be defeated to record that mission.

For even zero-based story index `i` use `s = +1` and for odd indices use `s = −1`. Relative to the boss position, the hunt lies at `(+28s, +8)`, the ambush at `(−25s, −9)`, the coffer at `(+21s, +16)` and the sealed offering at `(−21s, −16)`. The third chest lies at the paired main shrine plus `(+8, −7)`, with `+5.1` replacing `+8` for the very first one.

| Ref | Save ID | Area | Event | Name | X, Z | Opponents |
| --- | --- | --- | --- | --- | --- | --- |
| J01 | 0 | S01 | Hunt | The ember hound | 28, 4524 | Rahu · beast |
| J02 | 1 | S01 | Ambush | Knives at the well | -25, 4507 | Vey · elite + Nila · swift |
| J03 | 2 | S02 | Hunt | An empty kiln | 352, 3776 | Thorn · beast |
| J04 | 3 | S02 | Ambush | Broken porcelain | 405, 3759 | Vey · elite + Nila · swift |
| J05 | 4 | S03 | Hunt | Thorns of silk | 168, 2600 | Rahu · beast |
| J06 | 5 | S03 | Ambush | The final spool | 115, 2583 | Vey · elite + Nila · swift |
| J07 | 6 | S04 | Hunt | The iron hart | -432, 1592 | Thorn · beast |
| J08 | 7 | S04 | Ambush | Ink on copper | -379, 1575 | Vey · elite + Nila · swift |
| J09 | 8 | S05 | Hunt | The drowned ox | 28, 412 | Rahu · beast |
| J10 | 9 | S05 | Ambush | The ferryman’s toll | -25, 395 | Vey · elite + Nila · swift |
| J11 | 10 | S06 | Hunt | River teeth | -200, -364 | Thorn · beast |
| J12 | 11 | S06 | Ambush | A glass oath | -147, -381 | Vey · elite + Nila · swift |
| J13 | 12 | S07 | Hunt | The blind choir | -388, -1344 | Rahu · beast |
| J14 | 13 | S07 | Ambush | The silent drum | -441, -1361 | Vey · elite + Nila · swift |
| J15 | 14 | S08 | Hunt | An old promise | 20, -2296 | Thorn · beast |
| J16 | 15 | S08 | Ambush | A student returns | 73, -2313 | Vey · elite + Nila · swift |
| J17 | 16 | S09 | Hunt | The last wing | 432, -3488 | Rahu · beast |
| J18 | 17 | S09 | Ambush | Cinder knives | 379, -3505 | Vey · elite + Nila · swift |
| J19 | 18 | S10 | Hunt | The red collector | 76, -4688 | Thorn · beast |
| J20 | 19 | S10 | Ambush | Watch of the crown | 129, -4705 | Vey · elite + Nila · swift |

All missions pay 3 Shards, 2 Amber and 1 Ancient Seal. The reward is per completed mission. The two enemies in an ambush share a mission ID. A hunt and an ambush in the same area have separate IDs. Finishing a side mission never advances the main chapter.

### Chest ledger

Stand close to the listed point outside combat and use `G`. A coffer is only about 11.4 m from its hunt center. A sealed offering is roughly 8.1 m from its ambush center. Approaching either can trigger its defense before you can interact. Treat the first Pilgrim’s cache as the safe tutorial reward. Resources in the last column are Shards / Amber / Seals.

| Ref | Save ID | Area | Chest | X, Z | Y m | Reward |
| --- | --- | --- | --- | --- | --- | --- |
| C01 | 0 | S01 | Hunter’s coffer | 21, 4532 | 90.52 | 3 / 2 / 1 |
| C02 | 1 | S01 | Sealed offering | -21, 4500 | 91.45 | 3 / 2 / 1 |
| C03 | 2 | S01 | Pilgrim’s cache | 5.1, 4641 | 92.87 | 2 / 1 / 0 |
| C04 | 3 | S02 | Hunter’s coffer | 359, 3784 | 74.18 | 3 / 2 / 1 |
| C05 | 4 | S02 | Sealed offering | 401, 3752 | 74.18 | 3 / 2 / 1 |
| C06 | 5 | S02 | Pilgrim’s cache | 356, 3809 | 74.18 | 2 / 1 / 0 |
| C07 | 6 | S03 | Hunter’s coffer | 161, 2608 | 137.1 | 3 / 2 / 1 |
| C08 | 7 | S03 | Sealed offering | 119, 2576 | 137.05 | 3 / 2 / 1 |
| C09 | 8 | S03 | Pilgrim’s cache | 168, 2637 | 137.1 | 2 / 1 / 0 |
| C10 | 9 | S04 | Hunter’s coffer | -425, 1600 | 51.81 | 3 / 2 / 1 |
| C11 | 10 | S04 | Sealed offering | -383, 1568 | 51.89 | 3 / 2 / 1 |
| C12 | 11 | S04 | Pilgrim’s cache | -388, 1633 | 51.81 | 2 / 1 / 0 |
| C13 | 12 | S05 | Hunter’s coffer | 21, 420 | 74.67 | 3 / 2 / 1 |
| C14 | 13 | S05 | Sealed offering | -21, 388 | 74.72 | 3 / 2 / 1 |
| C15 | 14 | S05 | Pilgrim’s cache | -20, 445 | 74.64 | 2 / 1 / 0 |
| C16 | 15 | S06 | Hunter’s coffer | -193, -356 | 5.25 | 3 / 2 / 1 |
| C17 | 16 | S06 | Sealed offering | -151, -388 | 5.25 | 3 / 2 / 1 |
| C18 | 17 | S06 | Pilgrim’s cache | -148, -327 | 5.25 | 2 / 1 / 0 |
| C19 | 18 | S07 | Hunter’s coffer | -395, -1336 | 23.51 | 3 / 2 / 1 |
| C20 | 19 | S07 | Sealed offering | -437, -1368 | 23.72 | 3 / 2 / 1 |
| C21 | 20 | S07 | Pilgrim’s cache | -412, -1303 | 23.5 | 2 / 1 / 0 |
| C22 | 21 | S08 | Hunter’s coffer | 27, -2288 | 88.55 | 3 / 2 / 1 |
| C23 | 22 | S08 | Sealed offering | 69, -2320 | 88.61 | 3 / 2 / 1 |
| C24 | 23 | S08 | Pilgrim’s cache | 40, -2259 | 88.55 | 2 / 1 / 0 |
| C25 | 24 | S09 | Hunter’s coffer | 425, -3480 | 100.5 | 3 / 2 / 1 |
| C26 | 25 | S09 | Sealed offering | 383, -3512 | 100.47 | 3 / 2 / 1 |
| C27 | 26 | S09 | Pilgrim’s cache | 400, -3447 | 100.51 | 2 / 1 / 0 |
| C28 | 27 | S10 | Hunter’s coffer | 83, -4680 | 100.93 | 3 / 2 / 1 |
| C29 | 28 | S10 | Sealed offering | 125, -4712 | 102.55 | 3 / 2 / 1 |
| C30 | 29 | S10 | Pilgrim’s cache | 120, -4647 | 100.88 | 2 / 1 / 0 |

[Back to contents](#contents)

---

## 15 Checkpoints and collectible memories

The first ten shrines are associated with the ten main encounters. Shrine H01 starts lit. The remaining twenty reward cross-country travel. “Nearest landmark” below is computed from coordinates, including when the local map label says Wild ground. Offset is the horizontal distance between the two logical centers.

| Ref | Save ID | X, Z | Y m | Nearest landmark | Offset m | Use |
| --- | --- | --- | --- | --- | --- | --- |
| H01 | 0 | 0, 4648 | 92.87 | L096 · Loom Village | 88 | Start · S01 |
| H02 | 1 | 348, 3816 | 74.18 | L086 · Kiln of Names | 57.69 | S02 |
| H03 | 2 | 160, 2644 | 137.1 | L076 · Weaver’s Cut | 55.71 | S03 |
| H04 | 3 | -396, 1640 | 51.81 | L066 · Copper Steps | 56.57 | S04 |
| H05 | 4 | -28, 452 | 74.64 | L056 · Bridge of Vows | 55.57 | S05 |
| H06 | 5 | -156, -320 | 5.25 | L046 · North Bank | 54.41 | S06 |
| H07 | 6 | -420, -1296 | 23.5 | L036 · Widow’s Reach | 56.14 | S07 |
| H08 | 7 | 32, -2252 | 88.55 | L026 · Hall of Hands | 54.41 | S08 |
| H09 | 8 | 392, -3440 | 100.51 | L016 · Cinder Palace | 57.27 | S09 |
| H10 | 9 | 112, -4640 | 100.88 | L006 · Crown Sluice | 56.57 | S10 |
| H11 | 10 | -3772, -4456 | 150.81 | L002 · Mirror of Snow | 0 | Exploration |
| H12 | 11 | 2388, -4660 | 199.79 | L008 · Red Salt Pass | 0 | Exploration |
| H13 | 12 | -1728, -3348 | 54.28 | L014 · Pine Coffins | 0 | Exploration |
| H14 | 13 | 3664, -3384 | 98.39 | L019 · Smokeless Kiln | 0 | Exploration |
| H15 | 14 | -2464, -2652 | 30.12 | L023 · Crane Bastion | 0 | Exploration |
| H16 | 15 | 4512, -2472 | 42.42 | L030 · Amber Fields | 0 | Exploration |
| H17 | 16 | -3708, -1484 | 5.92 | L032 · Silent Mill | 0 | Exploration |
| H18 | 17 | 2352, -1464 | 5.25 | L038 · Cloud Kilns | 0 | Exploration |
| H19 | 18 | -1756, -432 | 41.79 | L044 · Rain Chapel | 0 | Exploration |
| H20 | 19 | 3384, -632 | 29.64 | L049 · Saffron Lock | 0 | Exploration |
| H21 | 20 | -2732, 588 | 5.25 | L053 · Orchid Weir | 0 | Exploration |
| H22 | 21 | 4304, 608 | 5.25 | L060 · Red Oar | 0 | Exploration |
| H23 | 22 | -3740, 1472 | 19.78 | L062 · Charcoal Camp | 0 | Exploration |
| H24 | 23 | 2424, 1636 | 57.06 | L068 · Old Watch | 0 | Exploration |
| H25 | 24 | -1468, 2424 | 106.79 | L074 · Cedar Pass | 0 | Exploration |
| H26 | 25 | 3696, 2564 | 10.46 | L079 · Sun Gate | 0 | Exploration |
| H27 | 26 | -2388, 3532 | 11.57 | L083 · Reed Garden | 0 | Exploration |
| H28 | 27 | 4264, 3388 | 113.17 | L090 · Autumn Court | 0 | Exploration |
| H29 | 28 | -3724, 4564 | 47 | L092 · Silent Flute | 0 | Exploration |
| H30 | 29 | 2256, 4408 | 94.8 | L098 · Ashen Fields | 0 | Exploration |

### Memory register

The golden map rings show only missing memories. Pick one up while safe to add its name and first-person fragment to the Journal. The Journal displays the order in which you found them. The table follows the data IDs so you can identify a gap in a save. Each entry adds 3 to maximum HP permanently for this journey.

| Ref | Save ID | Name | X, Z | Landmark | Fragment |
| --- | --- | --- | --- | --- | --- |
| M01 | 0 | Potter’s thumb | -4716, -4392 | L001 · Mourning Spire | I knew the cup was level when the water stopped trembling. |
| M02 | 1 | A farmer’s count | 1544, -4460 | L007 · Sunless Furnace | My daughter counted the seedlings. I counted her footsteps. |
| M03 | 2 | Knots of the watch | -2600, -3532 | L013 · Chalk Sanctuary | I tied one last knot so the watch rope would hold until sunrise. |
| M04 | 3 | A reed flute | 3664, -3384 | L019 · Smokeless Kiln | An old song came back through the holes in a reed. |
| M05 | 4 | Kiln keeper’s fire | -4356, -2680 | L021 · Icefall Orchard | The flame turned blue. That was when I sealed the kiln. |
| M06 | 5 | A dancer’s turn | 1364, -2588 | L027 · Ivory Granary | My son remembered the step I forgot. We finished the dance. |
| M07 | 6 | The scribe’s hand | -2492, -1456 | L033 · Thunder Pine | I wrote our names in the margin so the bell could never take them. |
| M08 | 7 | The dyer’s eye | 3328, -1604 | L039 · Broken Compass | That last streak of red in the sky is the colour I was looking for. |
| M09 | 8 | The doctor’s pulse | -4452, -456 | L041 · High Net | I counted the beats in his wrist until he woke. |
| M10 | 9 | A maker’s chisel | 1616, -532 | L047 · Grey Ferry | My chisel left a little moon on every door I made. |
| M11 | 10 | The ferryman | -2732, 588 | L053 · Orchid Weir | I watched the far bank. The current did the rest. |
| M12 | 11 | A bellows breath | 3672, 456 | L059 · Lotus Tower | My apprentice took my place at the bellows. |
| M13 | 12 | The first sail | -4656, 1452 | L061 · The Nine Reeds | The wind pulled the needle from my hand. |
| M14 | 13 | The grain scale | 1288, 1516 | L067 · Copper Quarry | I knew the weight of a harvest before I could read. |
| M15 | 14 | The paint pot | -2340, 2580 | L073 · Bell Quarry | Yellow ochre. Two drops of oil. Now I remember. |
| M16 | 15 | Two clay birds | 3696, 2564 | L079 · Sun Gate | She moulded one for each of us. |
| M17 | 16 | A sailor’s chart | -4620, 3512 | L081 · High Thatch | The stars make a crooked path home. |
| M18 | 17 | A fallen note | 1504, 3620 | L087 · Silk Market | If you tune the strings too tightly they weep. |
| M19 | 18 | Old bread | -2716, 4636 | L093 · Low Orchard | Somewhere I still know how to feed my sons. |
| M20 | 19 | The last knot | 3504, 4660 | L099 · The Red Wall | Ila taught me the knot that holds a name. |

[Back to contents](#contents)

---

## 16 Patrol register

Patrol numbering is P01–P50. The actual `kills` IDs are 10–59. X and Z mark the center of the short patrol route. **Live name** is from the runtime. The older atlas uses some different role names. Its labels are included by matching the center coordinates. Repeated names denote separate enemies. The combat type and model columns distinguish a repeated appearance from its behavior.

| Ref | Kill ID | Live name | Type / rig | Center X, Z | Nearest landmark | Older atlas name |
| --- | --- | --- | --- | --- | --- | --- |
| P01 | 10 | Reed assassin | swift / Nila | -4716, -4392 | L001 · Mourning Spire | Reed scout |
| P02 | 11 | Bronze guard | heavy / Vey | -1572, -4660 | L004 · Candle Gorge | Bronze sentinel |
| P03 | 12 | Silk stalker | swift / Nila | 1544, -4460 | L007 · Sunless Furnace | Flood runner |
| P04 | 13 | Bell warden | heavy / Sova | 4632, -4480 | L010 · Pale Harbour | Bell warden |
| P05 | 14 | Bell warden | heavy / Sova | -3708, -3492 | L012 · Three Widows | Bell warden |
| P06 | 15 | Ash hound | beast / Rahu | -448, -3392 | L015 · Twelve Oars | Ash demon |
| P07 | 16 | Briar beast | beast / Thorn | 2364, -3680 | L018 · Sunken Stair | Briar demon |
| P08 | 17 | Oath guard | heavy / Vey | 3664, -3410 | L019 · Smokeless Kiln | Oath guard |
| P09 | 18 | Oath guard | heavy / Vey | -4356, -2680 | L021 · Icefall Orchard | Oath guard |
| P10 | 19 | Hollow monk | elite / Rahu | -1672, -2564 | L024 · Sable Gate | Fallen monk |
| P11 | 20 | Reed assassin | swift / Nila | 1364, -2588 | L027 · Ivory Granary | Reed scout |
| P12 | 21 | Bronze guard | heavy / Vey | 4512, -2498 | L030 · Amber Fields | Bronze sentinel |
| P13 | 22 | Bronze guard | heavy / Vey | -3708, -1510 | L032 · Silent Mill | Bronze sentinel |
| P14 | 23 | Silk stalker | swift / Nila | -452, -1568 | L035 · The Drum Gate | Flood runner |
| P15 | 24 | Bell warden | heavy / Sova | 2352, -1490 | L038 · Cloud Kilns | Bell warden |
| P16 | 25 | Ash hound | beast / Rahu | 3328, -1604 | L039 · Broken Compass | Ash demon |
| P17 | 26 | Ash hound | beast / Rahu | -4452, -456 | L041 · High Net | Ash demon |
| P18 | 27 | Briar beast | beast / Thorn | -1756, -458 | L044 · Rain Chapel | Briar demon |
| P19 | 28 | Oath guard | heavy / Vey | 1616, -532 | L047 · Grey Ferry | Oath guard |
| P20 | 29 | Hollow monk | elite / Rahu | 4624, -392 | L050 · Black Sands | Fallen monk |
| P21 | 30 | Hollow monk | elite / Rahu | -3544, 360 | L052 · Tamarind Ford | Fallen monk |
| P22 | 31 | Reed assassin | swift / Nila | -344, 440 | L055 · Silt Garden | Reed scout |
| P23 | 32 | Bronze guard | heavy / Vey | 2448, 436 | L058 · Long Wharf | Bronze sentinel |
| P24 | 33 | Silk stalker | swift / Nila | 3672, 456 | L059 · Lotus Tower | Flood runner |
| P25 | 34 | Silk stalker | swift / Nila | -4656, 1452 | L061 · The Nine Reeds | Flood runner |
| P26 | 35 | Bell warden | heavy / Sova | -1760, 1460 | L064 · Leaning Pine | Bell warden |
| P27 | 36 | Ash hound | beast / Rahu | 1288, 1516 | L067 · Copper Quarry | Ash demon |
| P28 | 37 | Briar beast | beast / Thorn | 4672, 1344 | L070 · Stag Abbey | Briar demon |
| P29 | 38 | Briar beast | beast / Thorn | -3648, 2572 | L072 · Jade Stair | Briar demon |
| P30 | 39 | Oath guard | heavy / Vey | -536, 2436 | L075 · Orchard of Keys | Oath guard |
| P31 | 40 | Hollow monk | elite / Rahu | 2652, 2472 | L078 · The Red Loom | Fallen monk |
| P32 | 41 | Reed assassin | swift / Nila | 3696, 2538 | L079 · Sun Gate | Reed scout |
| P33 | 42 | Reed assassin | swift / Nila | -4620, 3512 | L081 · High Thatch | Reed scout |
| P34 | 43 | Bronze guard | heavy / Vey | -1376, 3344 | L084 · Fisher’s Bone | Bronze sentinel |
| P35 | 44 | Silk stalker | swift / Nila | 1504, 3620 | L087 · Silk Market | Flood runner |
| P36 | 45 | Bell warden | heavy / Sova | 4264, 3362 | L090 · Autumn Court | Bell warden |
| P37 | 46 | Bell warden | heavy / Sova | -3724, 4538 | L092 · Silent Flute | Bell warden |
| P38 | 47 | Ash hound | beast / Rahu | -736, 4468 | L095 · Votive Ring | Ash demon |
| P39 | 48 | Briar beast | beast / Thorn | 2256, 4382 | L098 · Ashen Fields | Briar demon |
| P40 | 49 | Oath guard | heavy / Vey | 3504, 4660 | L099 · The Red Wall | Oath guard |
| P41 | 50 | Reed assassin | swift / Nila | 0, 4596 | L096 · Loom Village | Reed scout |
| P42 | 51 | Bronze guard | heavy / Vey | 256, 3256 | L086 · Kiln of Names | Bronze sentinel |
| P43 | 52 | Ash hound | beast / Rahu | -92, 2144 | L076 · Weaver’s Cut | Ash demon |
| P44 | 53 | Silk stalker | swift / Nila | -232, 1064 | L066 · Copper Steps | Flood runner |
| P45 | 54 | Bell warden | heavy / Sova | -164, 876 | L055 · Silt Garden | Bell warden |
| P46 | 55 | Oath guard | heavy / Vey | -384, -1048 | L036 · Widow’s Reach | Oath guard |
| P47 | 56 | Hollow monk | elite / Rahu | -60, -2004 | L026 · Hall of Hands | Fallen monk |
| P48 | 57 | Veiled cutthroat | swift / Nila | 332, -3128 | L016 · Cinder Palace | Silk blade |
| P49 | 58 | Briar beast | beast / Thorn | 256, -4020 | L016 · Cinder Palace | Briar demon |
| P50 | 59 | Bronze guard | heavy / Vey | 128, -4576 | L006 · Crown Sluice | Bronze sentinel |

### Patrol totals by archetype

| Archetype | Individuals | Opening cue | Full loop |
| --- | --- | --- | --- |
| swift | 13 | gold | gold → blue → red → gold |
| heavy | 20 | blue | blue → red → gold → blue |
| beast | 12 | red | red → gold → blue → gold |
| elite | 5 | blue | blue → red → red → gold → blue |

[Back to contents](#contents)

---

## 17 Landmark atlas and all field notes

Landmarks occupy ten broad north-to-south bands. Read west to east across each row. The compact index uses the order of `routes.sites`. The coordinate register is authoritative when a location sits close to a grid boundary. The story follows the sixth listed column from the southernmost band to the northernmost. Search for a reference such as `L096` to jump between tables.

### Province index from north to south

| Band | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 01 | L001 Mourning Spire | L002 Mirror of Snow | L003 Old Star Keep | L004 Candle Gorge | L005 Kite Monastery | L006 Crown Sluice | L007 Sunless Furnace | L008 Red Salt Pass | L009 Wolf Bell | L010 Pale Harbour |
| 02 | L011 West Flint | L012 Three Widows | L013 Chalk Sanctuary | L014 Pine Coffins | L015 Twelve Oars | L016 Cinder Palace | L017 The Still Forge | L018 Sunken Stair | L019 Smokeless Kiln | L020 Pilgrim’s End |
| 03 | L021 Icefall Orchard | L022 Slate Foundry | L023 Crane Bastion | L024 Sable Gate | L025 Tin Soldiers | L026 Hall of Hands | L027 Ivory Granary | L028 Bitter Gourd | L029 Watch of Ash | L030 Amber Fields |
| 04 | L031 Cold Quarry | L032 Silent Mill | L033 Thunder Pine | L034 Blue Rope Camp | L035 The Drum Gate | L036 Widow’s Reach | L037 Drowned Crown | L038 Cloud Kilns | L039 Broken Compass | L040 Pearl Mine |
| 05 | L041 High Net | L042 Winter Jetty | L043 Jar of Nails | L044 Rain Chapel | L045 Temple of Eels | L046 North Bank | L047 Grey Ferry | L048 Potter’s Wharf | L049 Saffron Lock | L050 Black Sands |
| 06 | L051 South Chain | L052 Tamarind Ford | L053 Orchid Weir | L054 Gull Rest | L055 Silt Garden | L056 Bridge of Vows | L057 Flood Shrine | L058 Long Wharf | L059 Lotus Tower | L060 Red Oar |
| 07 | L061 The Nine Reeds | L062 Charcoal Camp | L063 Hollow Buddha | L064 Leaning Pine | L065 Teahouse Hill | L066 Copper Steps | L067 Copper Quarry | L068 Old Watch | L069 Thunder Gate | L070 Stag Abbey |
| 08 | L071 Wind Palace | L072 Jade Stair | L073 Bell Quarry | L074 Cedar Pass | L075 Orchard of Keys | L076 Weaver’s Cut | L077 Tanners’ Bend | L078 The Red Loom | L079 Sun Gate | L080 Summer Mausoleum |
| 09 | L081 High Thatch | L082 Three Wells | L083 Reed Garden | L084 Fisher’s Bone | L085 Salt Yard | L086 Kiln of Names | L087 Silk Market | L088 Bronze Mound | L089 The Last Well | L090 Autumn Court |
| 10 | L091 West Moth | L092 Silent Flute | L093 Low Orchard | L094 Lacquer Pool | L095 Votive Ring | L096 Loom Village | L097 Old Rice Mill | L098 Ashen Fields | L099 The Red Wall | L100 Morning Gate |

### Field register

`L001` maps to saved visit ID 0. Subtract 1 from the L number to get the saved ID. The nearby references column groups exact site occupants and the nearest anchor for each patrol, shrine, memory or story encounter. These relationships help plan a visit. They do not expand the range at which the game records a discovery. Heights are sampled from the shipped terrain and rounded to two decimal places where needed.

### Band 01 · Mourning Spire to Pale Harbour

| Ref | Name | X, Z | Y m | Nearby references | Field note |
| --- | --- | --- | --- | --- | --- |
| L001 | Mourning Spire | -4716, -4392 | 153.86 | M01 · P01 | Every burial leaves a length of thread here. In winter the threads point towards the missing. |
| L002 | Mirror of Snow | -3772, -4456 | 150.81 | H11 | The bell founders polished this basin with salt. Ice still forms in the shape of an open palm. |
| L003 | Old Star Keep | -2460, -4404 | 135.58 | — | An astronomer drew the constellations on her cuffs. She could always find her way home. |
| L004 | Candle Gorge | -1572, -4660 | 204.9 | P02 | Miners took two candles underground. One was for the journey, the other for the names on the wall. |
| L005 | Kite Monastery | -760, -4596 | 223.64 | — | Monks sent kites over the peaks to measure the wind. One came down carrying a child’s prayer. |
| L006 | Crown Sluice | 104, -4696 | 101.18 | S10 · H10 · P50 | Sova can feel every shutter of the northern canals through the bronze of a single wheel. |
| L007 | Sunless Furnace | 1544, -4460 | 97.34 | M02 · P03 | The founder’s furnace was dug so deep that its keepers timed their shifts by birdsong. |
| L008 | Red Salt Pass | 2388, -4660 | 199.79 | H12 | Salt stained red by the ore in the pass preserves the voices of the mule drivers. |
| L009 | Wolf Bell | 3528, -4508 | 183.45 | — | The wolf used to call before the watch bell. Years after its death the guard still waits for it. |
| L010 | Pale Harbour | 4632, -4480 | 163.77 | P04 | There is no sea this high. The first pilgrims hauled their boats up here to escape the flood. |

### Band 02 · West Flint to Pilgrim’s End

| Ref | Name | X, Z | Y m | Nearby references | Field note |
| --- | --- | --- | --- | --- | --- |
| L011 | West Flint | -4640, -3380 | 128.4 | — | Every hearth in the western district once took its spark from the same black stone. |
| L012 | Three Widows | -3708, -3492 | 86.41 | P05 | Three sisters kept the watch together for forty years. The king’s register lists a single soldier. |
| L013 | Chalk Sanctuary | -2600, -3532 | 100.44 | M03 | The people of Chalk write their debts in dust. Each spring they welcome the first hard rain. |
| L014 | Pine Coffins | -1728, -3348 | 54.28 | H13 | Carpenters planted a pine for each coffin they made. Soon the forest hid the road. |
| L015 | Twelve Oars | -448, -3392 | 32.61 | P06 | Twelve oars came back from the north. The boat and its passengers never did. |
| L016 | Cinder Palace | 404, -3496 | 100.5 | S09 · H09 · P48 · P49 | The Storm Eater lived in the rafters as a wisp of steam until a bell gave it an appetite. |
| L017 | The Still Forge | 1548, -3368 | 45 | — | The smiths went on strike with their hammers raised. Someone cast their silhouettes in iron. |
| L018 | Sunken Stair | 2364, -3680 | 140.16 | P07 | When the water is low the steps show the high marks of seven generations of children. |
| L019 | Smokeless Kiln | 3664, -3384 | 98.39 | H14 · M04 · P08 | The last potter here learned to fire clay in a pit beneath wet leaves. The tax men saw no smoke. |
| L020 | Pilgrim’s End | 4388, -3592 | 98.56 | — | A woman finished the pilgrimage alone and waited six winters for her husband to start it. |

### Band 03 · Icefall Orchard to Amber Fields

| Ref | Name | X, Z | Y m | Nearby references | Field note |
| --- | --- | --- | --- | --- | --- |
| L021 | Icefall Orchard | -4356, -2680 | 86.55 | M05 · P09 | An avalanche buried the first orchard. Every apple since has ripened close to the ground. |
| L022 | Slate Foundry | -3332, -2480 | 75.2 | — | The slates that roof the school were carried south one at a time by its returning pupils. |
| L023 | Crane Bastion | -2464, -2652 | 30.12 | H15 | Guards copied the long stance of the cranes that nested above them. Vey called it his first lesson. |
| L024 | Sable Gate | -1672, -2564 | 48.14 | P10 | A family of dyers paid the gatekeeper to let them wash their silk in the royal tanks. |
| L025 | Tin Soldiers | -636, -2336 | 111.43 | — | Apprentices carved little soldiers for the children of the march. The children made them farmers. |
| L026 | Hall of Hands | 48, -2304 | 88.56 | S08 · H08 · P47 | Each pupil left a palm print here. Vey can still pick out the smallest one with his eyes closed. |
| L027 | Ivory Granary | 1364, -2588 | 37.74 | M06 · P11 | When the grain was gone, the keeper lent the keys to a family of owls. |
| L028 | Bitter Gourd | 2632, -2428 | 5.25 | — | A cook hid medicine in the village stew. The children learned to ask for a second helping. |
| L029 | Watch of Ash | 3512, -2420 | 66.44 | — | A watchman once raised the alarm by flinging ash into the sun. The whole district saw it. |
| L030 | Amber Fields | 4512, -2472 | 42.42 | H16 · P12 | Farmers keep a handful of last year’s rice above the door. No collector is allowed to touch it. |

### Band 04 · Cold Quarry to Pearl Mine

| Ref | Name | X, Z | Y m | Nearby references | Field note |
| --- | --- | --- | --- | --- | --- |
| L031 | Cold Quarry | -4420, -1640 | 82.09 | — | Dig two feet into the stone and it is winter. Traders carried blocks south to the fever houses. |
| L032 | Silent Mill | -3708, -1484 | 5.92 | H17 · P13 | The millstone stopped when the upper canal closed. The keeper still oils the axle on market days. |
| L033 | Thunder Pine | -2492, -1456 | 38.29 | M07 | The same tree was struck seven times. People hung bells from it to warn the next storm. |
| L034 | Blue Rope Camp | -1384, -1660 | 50.46 | — | The camp chose blue rope so that rescuers could follow it even through a wall of red dust. |
| L035 | The Drum Gate | -452, -1568 | 55.21 | P14 | Drums relayed news between the ridges. Irav knew the sound of every drummer’s hands. |
| L036 | Widow’s Reach | -416, -1352 | 23.54 | S07 · H07 · P46 | A widow threw a line across the flood. By sunrise there were forty people on the end of it. |
| L037 | Drowned Crown | 1404, -1524 | 50.98 | — | An iron circlet lies at the bottom of the tank. The last king lost it trying to save his horse. |
| L038 | Cloud Kilns | 2352, -1464 | 5.25 | H18 · P15 | The kiln vents sent a column of steam above the ridge. Fishermen used it to find their way home. |
| L039 | Broken Compass | 3328, -1604 | 47.14 | M08 · P16 | An officer broke his compass here after hearing the order to march on his own village. |
| L040 | Pearl Mine | 4632, -1452 | 73.88 | — | The first pearl was a bead of glass. The miner kept quiet long enough to feed his family. |

### Band 05 · High Net to Black Sands

| Ref | Name | X, Z | Y m | Nearby references | Field note |
| --- | --- | --- | --- | --- | --- |
| L041 | High Net | -4452, -456 | 5.25 | M09 · P17 | Nets hung above the quarried road caught stones by day and migrating birds at dusk. |
| L042 | Winter Jetty | -3576, -436 | 19.67 | — | On the coldest night the ferry ran across the ice on runners made from broken swords. |
| L043 | Jar of Nails | -2564, -360 | 5.25 | — | Each builder left a nail for the next repair. One rusted jar has outlived four bridges. |
| L044 | Rain Chapel | -1756, -432 | 41.79 | H19 · P18 | The roof has a hole over every seat. During the drought the congregation sat here and waited. |
| L045 | Temple of Eels | -436, -652 | 45 | — | An eel in the cistern was the first sign that water still ran beneath the sealed canal. |
| L046 | North Bank | -172, -372 | 5.25 | S06 · H06 | The Glass Widow is made of promises whispered into the river before a dangerous crossing. |
| L047 | Grey Ferry | 1616, -532 | 42.2 | M10 · P19 | The ferryman painted his boat grey so that the levy could slip past the watch in the mist. |
| L048 | Potter’s Wharf | 2380, -680 | 38.94 | — | A hundred broken cups lie under the pier. The potters threw in the ones that would not sing. |
| L049 | Saffron Lock | 3384, -632 | 29.64 | H20 | Dyers poured saffron into the lock to trace a leak. The next morning the palace well ran gold. |
| L050 | Black Sands | 4624, -392 | 15.36 | P20 | The dark sand sticks to a blade. Smiths once came here with magnets sewn into their sleeves. |

### Band 06 · South Chain to Red Oar

| Ref | Name | X, Z | Y m | Nearby references | Field note |
| --- | --- | --- | --- | --- | --- |
| L051 | South Chain | -4464, 592 | 72.5 | — | The southern chain held back logs for the mill. Marshal Dara had it fitted to the first boat. |
| L052 | Tamarind Ford | -3544, 360 | 41.51 | P21 | Travelers put tamarind stones in their mouths to keep the river from learning their names. |
| L053 | Orchid Weir | -2732, 588 | 5.25 | H21 · M11 | Orchids grew on the spillway even during the drought. Ila followed their roots to a hidden spring. |
| L054 | Gull Rest | -1664, 640 | 41.96 | — | After the fish left, the gulls learned the hours when the bakers swept their floors. |
| L055 | Silt Garden | -344, 440 | 5.55 | P22 · P45 | The flood took the garden wall and brought a whole hillside of fertile soil in return. |
| L056 | Bridge of Vows | 0, 404 | 74.66 | S05 · H05 | Marshal Dara chained empty boats across the channel. Every knot bears the seal of a different house. |
| L057 | Flood Shrine | 1556, 512 | 5.25 | — | The shrine keeper can tell how much water is coming by the time the ants climb the columns. |
| L058 | Long Wharf | 2448, 436 | 87.68 | P23 | A line of porters passed baskets hand to hand. Nobody knew who had paid for the grain. |
| L059 | Lotus Tower | 3672, 456 | 5.25 | M12 · P24 | The bell here was cast upside down. A lotus flower bloomed in the rainwater trapped inside it. |
| L060 | Red Oar | 4304, 608 | 5.25 | H22 | Paint from the red oar left a line on the flood wall. Nobody was willing to scrub it away. |

### Band 07 · The Nine Reeds to Stag Abbey

| Ref | Name | X, Z | Y m | Nearby references | Field note |
| --- | --- | --- | --- | --- | --- |
| L061 | The Nine Reeds | -4656, 1452 | 5.25 | M13 · P25 | Nine reeds made the pipes of the village flute. A tenth was kept to teach the next player. |
| L062 | Charcoal Camp | -3740, 1472 | 19.78 | H23 | The burners marked each bag with a wet thumb. Ila copied the whorl into the hem of her scarf. |
| L063 | Hollow Buddha | -2536, 1352 | 5.25 | — | A mason hid the names of the conscripted inside a bronze statue before sealing its back. |
| L064 | Leaning Pine | -1760, 1460 | 30.65 | P26 | On the first day of school Vey made every pupil stand like the crooked tree in the yard. |
| L065 | Teahouse Hill | -540, 1568 | 67.79 | — | The tea seller never asked where a traveler came from. She asked which cup felt right. |
| L066 | Copper Steps | -404, 1584 | 51.83 | S04 · H04 · P44 | The Briar Ox grew its first antler from a needle a tailor lost between the copper steps. |
| L067 | Copper Quarry | 1288, 1516 | 24.77 | M14 · P27 | Workers brought their children scraps of green copper. The scraps became birds, boats and bells. |
| L068 | Old Watch | 2424, 1636 | 57.06 | H24 | The youngest guard rang the bell a moment too soon. The levy found an empty village. |
| L069 | Thunder Gate | 3556, 1604 | 62.47 | — | Thunder rattled the door bolts loose every summer. The gatekeeper learned to sleep against them. |
| L070 | Stag Abbey | 4672, 1344 | 60.77 | P28 | Monks fed a white stag through a famine. Years later its herd led them to a stream. |

### Band 08 · Wind Palace to Summer Mausoleum

| Ref | Name | X, Z | Y m | Nearby references | Field note |
| --- | --- | --- | --- | --- | --- |
| L071 | Wind Palace | -4644, 2480 | 54.06 | — | The palace shutters open towards the mountains. At night they make the sound of a hundred looms. |
| L072 | Jade Stair | -3648, 2572 | 62.22 | P29 | The governor called the stones jade. The masons knew they were green from a century of rain. |
| L073 | Bell Quarry | -2340, 2580 | 123.96 | M15 | The great bell was tested here before it was hung. Every chisel fell silent at once. |
| L074 | Cedar Pass | -1468, 2424 | 106.79 | H25 | Cedar smoke kept the moths out of the caravans. The traders smelled of it long after they arrived. |
| L075 | Orchard of Keys | -536, 2436 | 106.51 | P30 | The lock keepers hung spare keys from the branches. In a storm the orchard sounded like applause. |
| L076 | Weaver’s Cut | 140, 2592 | 137.09 | S03 · H03 · P43 | Nila cut the first thread of her oath with her teeth. She kept the other half around her wrist. |
| L077 | Tanners’ Bend | 1524, 2556 | 113.15 | — | The tanners moved downstream of the wells. The palace followed them and demanded a second tax. |
| L078 | The Red Loom | 2652, 2472 | 121.43 | P31 | Ila wove a map of the canals into a wedding cloth. The bride slept beneath it for seven years. |
| L079 | Sun Gate | 3696, 2564 | 10.46 | H26 · M16 · P32 | At midsummer sunlight touches both hinges together. A pair of sisters used it to set their clocks. |
| L080 | Summer Mausoleum | 4392, 2464 | 45.07 | — | The old queen asked for a grave in the warmest place she knew. The gardeners planted shade trees. |

### Band 09 · High Thatch to Autumn Court

| Ref | Name | X, Z | Y m | Nearby references | Field note |
| --- | --- | --- | --- | --- | --- |
| L081 | High Thatch | -4620, 3512 | 76.04 | M17 · P33 | Roofers could cross this district without touching the road. Vey made them practice falling first. |
| L082 | Three Wells | -3468, 3372 | 127.08 | — | One well for the living, one for animals and one for travelers. Only the last was kept unlocked. |
| L083 | Reed Garden | -2388, 3532 | 11.57 | H27 | A basket maker taught each pattern to two children. The bell could only take it from one at a time. |
| L084 | Fisher’s Bone | -1376, 3344 | 86.4 | P34 | A rib of an enormous fish held up the market awning until a carpenter learned to copy its curve. |
| L085 | Salt Yard | -524, 3376 | 73.83 | — | The merchants weigh the salt twice, once in the sun and once in the shade. They charge for the water. |
| L086 | Kiln of Names | 380, 3768 | 74.18 | S02 · H02 · P42 | Rahu tastes the signatures beneath the pots. The unsigned bowls in this district belong to orphans. |
| L087 | Silk Market | 1504, 3620 | 122.66 | M18 · P35 | Silk was once sold by the length of the buyer’s reach. Vey always went on behalf of the school. |
| L088 | Bronze Mound | 2684, 3432 | 66.46 | — | The founders buried a flawed bell here. The ground hummed each time a cart crossed the hill. |
| L089 | The Last Well | 3448, 3572 | 76.74 | — | A dog found the well by digging under the collector’s bed. He had been selling water for months. |
| L090 | Autumn Court | 4264, 3388 | 113.17 | H28 · P36 | The court sat only after harvest. A good judgment left both families enough grain to see the spring. |

### Band 10 · West Moth to Morning Gate

| Ref | Name | X, Z | Y m | Nearby references | Field note |
| --- | --- | --- | --- | --- | --- |
| L091 | West Moth | -4424, 4604 | 127.31 | — | Moths followed the first pilgrim lantern all the way west. The shrine still lights one at dusk. |
| L092 | Silent Flute | -3724, 4564 | 47 | H29 · P37 | The flute maker drilled one hole too few. His daughter learned to sing the missing note. |
| L093 | Low Orchard | -2716, 4636 | 38.19 | M19 | Short trees let the children gather fruit without a ladder. They kept a basket for the night watch. |
| L094 | Lacquer Pool | -1384, 4348 | 52.31 | — | The lacquer workers laid their bowls upside down to dry. Rain turned the yard into a drum. |
| L095 | Votive Ring | -736, 4468 | 129.32 | P38 | Each family gave a ring to pay for the canal. Sova melted her own into the first gate. |
| L096 | Loom Village | 0, 4560 | 92.71 | S01 · H01 · P41 | Kesara and Ila learned their three knocks here, on opposite sides of a locked school door. |
| L097 | Old Rice Mill | 1596, 4548 | 53.21 | — | The miller could hear a single stone among the grain. His daughter checks every handful now. |
| L098 | Ashen Fields | 2256, 4408 | 94.8 | H30 · P39 | The ash of the burned tax ledgers made this the richest soil in the district. |
| L099 | The Red Wall | 3504, 4660 | 56.62 | M20 · P40 | A red wall separated the sword school from the dyers. Both sides claimed to have painted it first. |
| L100 | Morning Gate | 4312, 4440 | 160.37 | — | The eastern gate opens before dawn. Its keeper refuses to make the sun wait. |

[Back to contents](#contents)

---

## 18 Road network and river crossings

The route data contains 20 polylines, 629 graph nodes and 709 edge records. Summing all successive two-dimensional segments gives 188.380 km of authored centerlines. This sum can include shared passages. The main quest follows only a portion of the network. The first road’s full polyline length and the simulated checkpoint-to-boss journey measure different paths.

The two endpoint labels are the nearest named sites to the first and final vertices. The stored point count includes both endpoints.

| Road data index | Closest site to start | Closest site to end | Points | Length m |
| --- | --- | --- | --- | --- |
| 0 | Loom Village | Crown Sluice | 35 | 9965.4 |
| 1 | West Moth | Mourning Spire | 36 | 9408.54 |
| 2 | Silent Flute | Mirror of Snow | 36 | 9346.14 |
| 3 | Low Orchard | Old Star Keep | 36 | 9350.5 |
| 4 | Lacquer Pool | Candle Gorge | 36 | 9311.28 |
| 5 | Votive Ring | Kite Monastery | 36 | 9403.04 |
| 6 | Old Rice Mill | Sunless Furnace | 36 | 9383.43 |
| 7 | Ashen Fields | Red Salt Pass | 36 | 9437.47 |
| 8 | The Red Wall | Wolf Bell | 36 | 9510.28 |
| 9 | Morning Gate | Pale Harbour | 36 | 9391.39 |
| 10 | Mourning Spire | Pale Harbour | 37 | 9616.55 |
| 11 | West Flint | Pilgrim’s End | 37 | 9560.66 |
| 12 | Icefall Orchard | Amber Fields | 37 | 9162.18 |
| 13 | Cold Quarry | Pearl Mine | 37 | 9585.18 |
| 14 | High Net | Black Sands | 37 | 9482.3 |
| 15 | South Chain | Red Oar | 37 | 9124.01 |
| 16 | The Nine Reeds | Stag Abbey | 37 | 9592.01 |
| 17 | Wind Palace | Summer Mausoleum | 37 | 9386.49 |
| 18 | High Thatch | Autumn Court | 37 | 9254.5 |
| 19 | West Moth | Morning Gate | 37 | 9108.71 |

The river occupies the east-west strip around Z = 0. The safe-ground check rejects `abs(Z) ≤ 19.6` unless `abs(X − bridgeX) < 3.8` for a listed crossing. The span height for `abs(Z) < 20` on a bridge is `2.28 + 1.4 × (1 − Z² / 400)` metres. It reaches 3.68 m at the middle. Stay near the centerline to avoid railings or edge collisions. The west and east X limits below are exclusive.

| Crossing west to east | Center X | West X limit | East X limit | Nearest site near south end | Nearest site near north end |
| --- | --- | --- | --- | --- | --- |
| 01 | -4456 | -4459.8 | -4452.2 | L041 · High Net | L041 · High Net |
| 02 | -3560 | -3563.8 | -3556.2 | L052 · Tamarind Ford | L052 · Tamarind Ford |
| 03 | -2648 | -2651.8 | -2644.2 | L043 · Jar of Nails | L043 · Jar of Nails |
| 04 | -1712 | -1715.8 | -1708.2 | L044 · Rain Chapel | L044 · Rain Chapel |
| 05 | -392 | -395.8 | -388.2 | L055 · Silt Garden | L046 · North Bank |
| 06 | -88 | -91.8 | -84.2 | L056 · Bridge of Vows | L046 · North Bank |
| 07 | 1584 | 1580.2 | 1587.8 | L057 · Flood Shrine | L047 · Grey Ferry |
| 08 | 2416 | 2412.2 | 2419.8 | L058 · Long Wharf | L058 · Long Wharf |
| 09 | 3528 | 3524.2 | 3531.8 | L059 · Lotus Tower | L059 · Lotus Tower |
| 10 | 4464 | 4460.2 | 4467.8 | L050 · Black Sands | L050 · Black Sands |

Windstep projects each endpoint onto each candidate segment, clamps the projection to that segment and chooses the closest foot. If both are on the same segment the route returns the two feet and actual goal. Otherwise Dijkstra’s algorithm starts from both endpoints of the starting edge, relaxes link distances and reconstructs a route from the cheaper end of the destination edge. It does not guarantee that the short off-road piece at each end is obstacle-free.

The journey also generates 2,757 roadside placement records. Each segment starts the first possible placement 22 m along its length, stops before the last 11 m, and advances by 36 m on road zero or 72 m elsewhere. Placements within 30 m of the river center or 82 m of Loom Village are skipped. An additional opening placement sits at `0, 4637`. These records seed decorative groups. They are separate from the 30 save shrines.

[Back to contents](#contents)

---

## 19 Settings and camera

Open **Settings** on the title screen or press `Esc` during play. The graphics, combat, controls and audio panels apply changes as you make them. There is no separate Apply button. The footer warns if a journey write has failed. **Reset options** resets all four panels and keyboard bindings together. It leaves the campaign data intact. **Back** returns to the title when opened there. **Resume** returns to the road when opened during play.

Values below are the shipped defaults. Dropdowns save a zero-based index unless explicitly mapped. The shadow dropdown stores its actual texture side length. The controls panel also includes the 27 keyboard actions in the earlier table.

### Graphics options

| Menu label | Storage key | Available range | Default | Effect |
| --- | --- | --- | --- | --- |
| Quality preset | `preset` | Low / Medium / High / Ultra / Custom | Medium | Applies a set of nine linked graphics options. |
| Render scale | `scale` | 50–100% | 75% | Percentage of CSS viewport dimensions used for the internal render targets. |
| Shadow quality | `shadows` | Off / 1024 / 2048 / 4096 | 1024 | Side length of the moving sun shadow texture. Off stores 0. |
| Wet reflections | `wet` | Low / Medium / High | Medium | Sets pooled surface roughness and environment response together. |
| Rain & particles | `rain` | Off / Low / Medium / High | Medium | Sets the streak and splash counts and scales newly emitted sparks. |
| Atmospheric fog | `fog` | Low / High | High | Changes exponential fog density between 0.0168 and 0.0196. |
| Selective bloom | `bloom` | Off / On | On | Renders the glow layer and two reduced-size blur passes. |
| Vignette | `vignette` | Off / On | On | Subtle radial darkening near the screen edges. |
| FXAA | `aa` | Off / On | On | Post-process smoothing. WebGL context multisampling is disabled. |
| Impact chromatic aberration | `chroma` | Off / On | Off | Offsets red and blue samples in response to impact strength. |
| Exposure | `exposure` | 55–175% | 110% | Divided by 100 for tone mapping. 110 gives 1.10. |
| FPS & frame time | `fps` | Off / On | Off | Shows frames per second and average milliseconds per frame. |

### Combat & Camera options

| Menu label | Storage key | Available range | Default | Effect |
| --- | --- | --- | --- | --- |
| Camera assist | `assist` | Off / Combat only / Strong | Combat only | Automatic combat locks and additional view guidance at Strong. |
| Target switch sensitivity | `lockSpeed` | 1–100% | 50% | Higher values require less horizontal movement to change targets. |
| Deflect & Ghost-Step | `timing` | Master / Standard / Forgiving | Standard | Selects the 92, 150 or 210 ms perfect interval. |
| Hit-stop intensity | `hitstop` | 0–125% | 100% | Scales the simulation freeze. Zero removes hit-stop. |
| Camera shake | `shake` | 0–100% | 58% | Changes impact camera jitter. Zero minimizes camera kick. |
| HUD opacity | `opacity` | 20–100% | 100% | Sets the entire gameplay HUD opacity. |
| HUD scale | `hud` | 65–130% | 100% | Scales HUD contents and compensates for layout size. |

### Controls options

| Menu label | Storage key | Available range | Default | Effect |
| --- | --- | --- | --- | --- |
| Horizontal sensitivity | `senseX` | 1–100% | 52% | Horizontal pointer movement multiplier. |
| Vertical sensitivity | `senseY` | 1–100% | 48% | Vertical pointer movement multiplier. |
| Invert Y | `invert` | Off / On | Off | Reverses the pitch contribution of vertical mouse input. |

### Audio options

| Menu label | Storage key | Available range | Default | Effect |
| --- | --- | --- | --- | --- |
| Master | `master` | 0–100% | 69% | Global level multiplied by each channel. |
| Combat effects | `combat` | 0–100% | 84% | Impacts, enemy warnings, swings, Ghost-Step and clangs. |
| Ambient weather | `weather` | 0–100% | 56% | Level of storm.ogg. Independent from visual rain density. |
| Music | `music` | 0–100% | 39% | Level of tide.ogg. |
| Interface | `ui` | 0–100% | 58% | Hover ticks, brush sweeps, interaction and shrine bells. |

### Preset comparison

| Preset | Scale | Shadows | Wet | Rain | Fog | Bloom | Vignette | FXAA | Chroma |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Low | 55% | Off | Low | Low | Low | Off | On | Off | Off |
| Medium | 75% | 1024 | Medium | Medium | High | On | On | On | Off |
| High | 90% | 2048 | High | High | High | On | On | On | On |
| Ultra | 100% | 4096 | High | High | High | On | On | On | On |

Changing one of the nine preset-linked values selects **Custom**. Exposure and the FPS display are independent. Choosing Custom alone does not apply a new bundle. At a 1920 × 1080 CSS viewport the Medium internal target is 1440 × 810, or 56.25% of the full pixel count. A 50% scale draws one quarter as many pixels as 100%. The budget for shadows, scene updates, physics and animation scales differently.

### Rebinding

1. Select **Controls**, scroll to an action, click its binding and wait for **Press key…**.
2. Press one physical keyboard key. `Esc` cancels listening. Movement and action keys use physical codes, including the left and right distinction for modifiers.
3. If the new key was already in use, check both rows. A normal conflict swaps the previous mapping into the other action. When moving the default Escape pause assignment onto an occupied key, the displaced action takes the first free key from Z, X, C, V, U, P, H, Y, O, M or the numeric Enter fallback. Escape stays reserved.
4. Resume, test movement and reload the same URL to confirm persistence. The mouse button display describes fixed controls. The keyboard alternatives are rebindable. Avoid combinations normally reserved by the browser or operating system.

### Camera and lock behavior

- The perspective camera uses a 57° vertical field of view, a 0.064 m near plane and a 315 m far plane. Reset yaw is π and pitch is 0.16 radians. Pitch clamps to −0.18 through 0.91. Horizontal yaw subtracts `movementX × 0.000048 × senseX`. Pitch adds `movementY × 0.000042 × senseY` with the sign flipped by Invert Y.
- Lock candidates are living foes within 21 m, ordered by distance. Toggling without a current candidate chooses the nearest. A forced cycle steps through the sorted list and wraps. An existing lock is released on death or beyond 23 m. Unlocked combat focus chooses a nearby enemy within 13 m. Lock selection itself does not make a blocked magical attack valid.
- With a lock and several enemies present, horizontal motion accumulates into a target flick. A gap over 130 ms resets the gesture. The threshold is `235 − 2 × lockSpeed` units, so the default value 50 gives 135 units. A new switch needs over 340 ms since the previous one. Vertical movement still controls pitch.
- With automatic assistance disabled, manual locking still steers the view. Combat only can acquire a newly alert foe. Strong can also pull the camera towards live combat focus and align it while moving forward. Locked yaw smoothing uses `1 − exp(−strength × dt)` with strength `9 + 3 × assistIndex`. Strong’s unlocked combat focus uses 4.
- Camera arm length is 3.78 m in normal exploration, 4.75 m when focused and 2.6 m during a finisher. The shoulder offset is 0.52 m or 1.64 m with focus. Finisher framing adds 1.1 radians of yaw and lowers the pivot from 1.4 m to 1.1 m. Eighteen samples run along the camera path. From sample four, an obstacle check with 0.13 m padding can pull the camera closer. This is an approximation around large meshes.
- Leaving the browser window clears held input and pauses active play. Losing an acquired pointer lock also opens Graphics. If the browser denies recapture, click the scene again. A click can also start a cut, so recapture from a safe location.

[Back to contents](#contents)

---

## 20 Save format, backups and recovery

Three keys in browser localStorage hold the campaign, settings and keyboard codes. Each value is a JSON string. Reads merge saved properties onto defaults. If access or parsing throws, the reader returns its fallback. A successful load does not prove that later writes will be allowed. Use the same browser profile, scheme, host and port every time. `localhost` and `127.0.0.1` are different hosts. A preview domain, production domain and custom domain have separate data. Private browsing or deleting site data can lose progress.

### Default journey object

`orun5/journey` is a single campaign slot with persistent ending history. A completely blank in-memory object has this shape. The key can be absent before the first save.

```json
{
  "chapter": 0,
  "checkpoint": 0,
  "shrines": [
    0
  ],
  "kills": [],
  "memories": [],
  "visited": [],
  "treasures": [],
  "missions": [],
  "levels": [
    0,
    0,
    0,
    0
  ],
  "bag": [
    0,
    0,
    0
  ],
  "weapon": 0,
  "ends": [],
  "ending": "",
  "difficulty": 1,
  "record": 0,
  "boons": [],
  "active": false
}
```

| Field | Meaning |
| --- | --- |
| `chapter` | Number of released story seals, 0–10. Also the next eligible story record ID while below 10. |
| `checkpoint` | Zero-based active shrine index, 0–29. Continue and retry use this position. |
| `shrines` | Lit shrine indices. The starting index 0 is included. |
| `kills` | Resolved fixed foe IDs, story 0–9 and patrol 10–59. Side records use a different array. |
| `memories` | Collected memory IDs 0–19 in pickup order. |
| `visited` | Landmark indices 0–99 for unlocked notes. |
| `treasures` | Opened chest IDs 0–29. |
| `missions` | Completed optional mission IDs 0–19, shared by both foes of an ambush. |
| `levels` | Four integers 0–3, ordered katana, twins, odachi, spear. |
| `bag` | Three counts in the order Blackstone Shards, Sha-Chi Amber, Ancient Seals. |
| `weapon` | Current zero-based weapon slot 0–3. |
| `ends` | Unique ending history, using sword and loom. Survives New journey. |
| `ending` | Current journey choice or empty before a decision. |
| `difficulty` | 0 Apprentice, 1 Keeper, 2 Unforgiving. |
| `record` | Shared maximum of hit streak and defeated trial opponents. It is not a separate, pure trial high score. Updates on hits are saved when a write occurs. |
| `boons` | Gift codes in order, 0 Bronze edge, 1 Deep well, 2 Red thread. Duplicates allowed. |
| `active` | True after choosing a new oath, enabling the Continue or Roam button. |

**What persists.** Oath selection replaces the campaign while retaining `ends` and `record`. Discoveries, rewards, checkpoint changes, rest, tempering, weapon selection, boons, endings and trial records write progress. A storage failure can display **Storage unavailable**. Without a successful write the current session can advance without surviving a reload.

**What resets.** Continue places the player at the saved shrine. It reconstructs health, guard, gift-based starting Essence, actors, cooldowns, camera orientation, action buffers, effects and attack state. Precise walking position, current enemy HP, active road course, current map pin, ongoing trial round, temporary supplies and the exact animation frame have no saved fields. Temporary broken scenery may stay gone across checkpoint resets in the same page and return on a fresh page. A new journey explicitly clears the broken set.

### Options and binding defaults

The serialized defaults below make it possible to compare a custom configuration against the original. `orun5/options` uses booleans, slider values and enum indices. `orun5/keys` maps actions to keyboard codes.

```json
{
  "preset": 1,
  "scale": 75,
  "shadows": 1024,
  "wet": 1,
  "rain": 2,
  "fog": 1,
  "bloom": true,
  "vignette": true,
  "aa": true,
  "chroma": false,
  "exposure": 110,
  "fps": false,
  "assist": 1,
  "lockSpeed": 50,
  "timing": 1,
  "hitstop": 100,
  "shake": 58,
  "opacity": 100,
  "hud": 100,
  "senseX": 52,
  "senseY": 48,
  "invert": false,
  "master": 69,
  "combat": 84,
  "weather": 56,
  "music": 39,
  "ui": 58
}
```

```json
{
  "forward": "KeyW",
  "left": "KeyA",
  "back": "KeyS",
  "right": "KeyD",
  "swift": "KeyJ",
  "deflect": "KeyK",
  "special": "KeyL",
  "breaker": "KeyB",
  "dodge": "Space",
  "step": "ShiftLeft",
  "lock": "KeyF",
  "cycle": "Tab",
  "katana": "Digit1",
  "twins": "Digit2",
  "odachi": "Digit3",
  "spear": "Digit4",
  "previous": "BracketLeft",
  "next": "BracketRight",
  "crescent": "KeyQ",
  "shadow": "KeyE",
  "infuse": "KeyR",
  "interact": "KeyG",
  "journal": "KeyN",
  "arsenal": "KeyI",
  "map": "KeyM",
  "wind": "KeyT",
  "pause": "Escape"
}
```

### Back up a save without changing it

1. Rest at a shrine and open the menu. Leave the normal browser profile open at the exact game origin.
2. In a Chromium browser open developer tools, select **Application → Local Storage** and select the site. Inspect only the three `orun5/` entries. A missing key can mean that section still uses defaults.
3. Copy each value into a private text file with the key name and date. Keep this backup outside `public/` and outside version control. An alternative is the read-only console expression below, which returns the three raw strings as a single JSON object. It makes no network requests or storage changes.
4. To restore to a new profile or domain, first preserve its existing values too. Open the destination game, pause on the title and use the same storage panel to set the matching keys. If you used the combined expression, each value must be decoded once to obtain its original string. Do not paste the outer JSON document into a single storage field. Refresh the page and verify chapter, checkpoint, inventory and settings. Work only with backups you recognize.

```js
JSON.stringify(Object.fromEntries(
  ["orun5/journey", "orun5/options", "orun5/keys"]
    .map(key => [key, localStorage.getItem(key)])
), null, 2)
```

If the campaign appears to vanish, verify the exact address before selecting a new oath. Switching from `5173` to `5174` is enough to make an existing journey appear absent. If only the controls are wrong, use **Reset options** or restore only the keys and settings. There is no need to erase the whole browser profile.

[Back to contents](#contents)

---

## 21 Program structure and execution order

The site is delivered as unbundled ES modules. The Node utilities supply an HTTP server and validation. The gameplay, renderer, state, UI and audio run in the browser. The import map in `public/index.html` points the bare Three import at the vendored module. The page also contains the loading message, render canvas, HUD, menu root, fonts and stylesheet hooks. The game entry exports a promise named `ready` for testing.

### Startup and frame flow

```mermaid
flowchart TD
    A[HTML and local module imports] --> B[Load manifest]
    B --> C[World grid, rigs, props, maps and sky]
    C --> D[Create renderer, province, journey and actors]
    D --> E[Apply stored options and show title]
    E --> F[Start, continue or enter trial]
    F --> G[Stream nearby world and advance combat]
    G --> H[Check places, rewards and transitions]
    H --> I[Update camera, lights, effects and HUD]
    I --> J[Render scene and optional glow]
    J --> K[Composite to the screen]
    K --> G
    E --> L[Menus pause gameplay simulation]
    L --> I
```

The diagram is a reading aid. In a plain-text editor the numbered steps below give the same execution order.

1. `start()` calls `loadAssets` and updates the progress indicator by completed jobs. Required resource errors leave a startup message. The ready promise resolves with the game instance after initialization.
2. `Game` reads options, initializes sound, the renderer and scene, constructs a Province and a Journey, adds the material library, World, Kesara, contact data, effects, combat, input and UI. The first NPC’s point is corrected in the game constructor.
3. `home()` resets the view at the first shrine, turns the hero for the title view and displays the opening menu. A user gesture unlocks audio. Beginning a journey reinitializes the combat state, streams the current checkpoint, resolves any outstanding choice and captures the mouse when possible.
4. `requestAnimationFrame` calculates elapsed seconds. The first interval defaults to 0.016. The engine caps each simulation frame at 0.078 s. The FPS sampler uses the actual uncapped elapsed time. Every sample interval of at least 0.58 s displays mean FPS and mean milliseconds per frame.
5. While a menu is open, normal gameplay simulation returns early. The title can still animate the hero. Outside a menu the world streams around the player, combat runs in steps no larger than 1/60 s, a downed hero keeps animating, place interactions update and the pending screen transition advances.
6. The combat clock subtracts the remaining hit-stop from the step. Movement, cooldowns and actor timers use the remaining interval. An individual slowed foe additionally gets 0.25× updates. The camera, lighting, visual effects and rendering run on the outer frame, keeping sparks and impact shake alive during a freeze.
7. The HUD checks for a refresh approximately every 0.052 s. HP text rounds up, the two energy values round down, the objective shows rounded straight-line metres and the focus marker projects a point 1.32 m above the locked enemy. Menus hide gameplay guidance.
8. On a non-cached page exit the game stops its animation request, releases scene and render resources, closes the audio context and pauses streams. Tile unloading and actor removal handle shorter-lived allocations separately.

### Module map and source index

| File under public/game | Lines | Responsibility |
| --- | --- | --- |
| `actors.js` | 287 | Character skeleton cloning, robe material, bone normalization, animation adaptation, grips, pose and disposal. |
| `arts.js` | 62 | Cooldown data, spells, wave stepping and one-hit tracking. |
| `assets.js` | 292 | Path resolution, fetch, GLTF/HDR loading, generated texture maps, material caching and wetness shader. |
| `audio.js` | 95 | User-gesture unlock, two looped media streams and synthesized one-shot effects. |
| `combat.js` | 726 | Actor state, attack creation, target selection, collision windows, enemy intelligence, defenses, damage and timers. |
| `core.js` | 59 | Vector math, seeded generator, JSON storage helpers, nearest query, object attachment and cleanup. |
| `effects.js` | 280 | Ribbon history, rain, splash, spark and sigil pools, afterimages and impact lighting. |
| `geometry.js` | 239 | Parametric surfaces, decorative shapes, timber and tile forms, batching and instancing. |
| `main.js` | 448 | Game startup, lifecycle, camera, travel, story transitions, interaction and simulation scheduling. |
| `progression.js` | 228 | New save object, persistent journey, enemy records, quests, waypoints, reward and tempering rules. |
| `renderer.js` | 180 | WebGL 2, shadows, color management, render targets, FXAA and glow passes. |
| `road.js` | 103 | Height decoding, bridge rules, bounds, road graph construction and shortest path. |
| `settings.js` | 357 | Defaults, preset records, setting range definitions, keyboard mapping, pointer lock and event listeners. |
| `ui.js` | 506 | HTML rendering, card navigation, settings, journal, Arsenal, canvas map and HUD updates. |
| `weapon.js` | 133 | Weapon numbers, tier scaling and cached weapon geometry. |
| `world.js` | 671 | Procedural landmarks, tile lifetime, collision, water, vegetation, courts, interaction pieces and local lights. |

The source index below gives one-based line numbers in the original release. Each name points to a definition. Search inside the named module if your editor reformatted it.

| Source | Definitions and starting lines |
| --- | --- |
| actors.js | `clampTime` 6, `palette` 7, `builtinClips` 17, `robe` 18, `equivalent` 90, `canonical` 113, `bones` 121, `adapt` 129, `clips` 158, `shade` 172, `plane` 180, `Actor` 181, `constructor` 182, `equip` 222, `play` 238, `swing` 254, `update` 272, `dispose` 280 |
| arts.js | `arts` 3, `cast` 8, `waveStep` 44 |
| assets.js | `url` 5, `issues` 6, `get` 7, `optional` 15, `decoder` 24, `model` 25, `configure` 29, `texture` 36, `synth` 46, `surface` 103, `loadAssets` 110, `surfaces` 210 |
| audio.js | `Sound` 1, `constructor` 2, `apply` 6, `unlock` 10, `tone` 27, `fx` 60 |
| combat.js | `types` 5, `cueColor` 47, `windows` 48, `Combat` 49, `constructor` 50, `reset` 59, `maxHP` 92, `weapon` 95, `window` 99, `enemies` 102, `engaged` 105, `swinging` 108, `recovering` 112, `focus` 115, `note` 118, `spawn` 121, `stream` 149, `cycle` 190, `switchWeapon` 202, `defend` 220, `request` 247, `finisher` 343, `ghost` 365, `stop` 394, `damage` 397, `strike` 429, `incoming` 491, `enemy` 544, `tick` 634 |
| core.js | `V` 2, `dir` 5, `dist` 7, `delta` 8, `at` 9, `rng` 10, `store` 13, `read` 21, `nearest` 28, `detach` 39, `add` 50, `glow` 56 |
| effects.js | `blend` 5, `magicGeo` 6, `slash` 7, `streakVertex` 16, `streakFragment` 21, `Ribbon` 24, `constructor` 25, `step` 39, `Effects` 61, `constructor` 62, `apply` 135, `clear` 140, `ghost` 149, `dropGhost` 169, `burst` 173, `ring` 188, `tick` 198 |
| geometry.js | `surface` 3, `timber` 24, `turn` 48, `pole` 49, `band` 50, `timberGeo` 51, `orb` 53, `hoop` 54, `roof` 56, `peak` 69, `petal` 85, `pennant` 91, `bell` 96, `bambooPositions` 109, `cane` 115, `leaves` 116, `tmp` 152, `Batch` 153, `constructor` 154, `item` 159, `prop` 171, `flush` 178, `cask` 197, `buildContainer` 207 |
| main.js | `Game` 15, `constructor` 16, `apply` 74, `open` 87, `resume` 94, `resetAt` 110, `home` 132, `begin` 140, `warp` 161, `note` 168, `nextDuel` 172, `defeated` 182, `fall` 207, `vector` 210, `guide` 217, `travel` 227, `places` 245, `interact` 312, `camera` 337, `simulate` 379, `frame` 399, `dispose` 412, `start` 433, `ready` 448 |
| progression.js | `resources` 2, `prices` 3, `blank` 8, `Journey` 27, `constructor` 28, `seal` 161, `goal` 164, `objective` 174, `mark` 183, `save` 187, `newGame` 190, `award` 197, `upgrade` 201, `loot` 209, `victory` 216 |
| renderer.js | `vs` 4, `blurShader` 5, `finalShader` 13, `shader` 32, `Renderer` 40, `constructor` 41, `apply` 107, `render` 131, `dispose` 165 |
| road.js | `Province` 2, `constructor` 3, `sample` 27, `bridge` 41, `height` 44, `point` 47, `safe` 50, `path` 54 |
| settings.js | `defaultKeys` 2, `controls` 31, `presets` 60, `defaults` 106, `pages` 127, `keyName` 163, `loadSettings` 165, `Input` 168, `constructor` 169, `capture` 235, `clear` 243, `bind` 248, `key` 258 |
| ui.js | `btn` 7, `bar` 9, `tabs` 10, `mouse` 11, `num` 12, `UI` 13, `constructor` 14, `input` 36, `activate` 52, `card` 138, `draw` 141, `page` 264, `map` 348, `update` 430 |
| weapon.js | `weapons` 4, `stats` 70, `cache` 79, `weaponMesh` 80 |
| world.js | `W` 21, `lit` 23, `World` 24, `constructor` 25, `height` 80, `hit` 83, `move` 96, `sight` 106, `pagoda` 115, `lantern` 164, `gate` 208, `block` 253, `bamboo` 261, `piece` 268, `build` 312, `sideCourts` 483, `wayside` 529, `restart` 594, `stream` 603, `cull` 632, `light` 651 |

### Which file to edit first

| Goal | Primary edit | Follow-up check |
| --- | --- | --- |
| Change the price of tempering | `progression.js` · prices | Check exact-cost and insufficient-bag cases. |
| Balance a weapon | `weapon.js` · weapons and stats | Inspect `combat.js` multipliers and the active windows after changing intervals. |
| Change perfect timing | `combat.js` · windows | Check telegraph brightness, protection, dodge and hold transition together. |
| Change the story text | `world/legend.json` plus cards in `ui.js` | Verify the matching index and the full title-to-ending sequence. |
| Move a boss | `world/routes.json` · foes | Recheck its derived side missions, cover, road, chapter order and contact locations. |
| Add a statue | `assets/manifest.json` · props and placements | Check scale, orientation, radius, road clearance and materials. |
| Change a binding | `settings.js` · defaultKeys and controls | Test rebinding conflicts and stored older settings. |
| Revise colors or typography | `style.css` for UI, `actors.js` and `world.js` for materials | Test both a dark rain scene and the pause overlay. |
| Diagnose a missing resource | `assets.js` and the Network panel | Compare path case, glTF sidecars, MIME type, response body and manifest version. |

[Back to contents](#contents)

---

## 22 Terrain generation, architecture and collision

### The province grid

`public/assets/world/orun.dat` is a 2501 × 2501 grid. It contains 6,255,001 samples at four-metre spacing, including both edges. Every sample is three bytes. The exact file size is 18,765,003 bytes. The grid is loaded into a Uint8Array. The first two bytes encode little-endian centimeters above an offset of −3 m. The last byte stores unsigned road distance in quarter metres. The largest stored distance is 63.75 m.

For position X, Z, calculate `u = clamp(1250 + X/4, 0, 2499.999)` and `v = clamp(1250 + Z/4, 0, 2499.999)`. Let `i = floor(u)` and `j = floor(v)`. Within the cell, `r = u − i` and `s = v − j`. The clamp keeps all four neighboring reads in bounds, even at the positive edge.

```text
b = 3 × (i + 2501 × j)
height(p) = 0.01 × (bytes[p] + 256 × bytes[p + 1]) − 3
roadDistance(p) = bytes[p + 2] / 4
A = sample(b)
B = sample(b + 3)
C = sample(b + 7503)
D = sample(b + 7506)
if r + s < 1, result = A × (1 − r − s) + B × r + C × s
otherwise, result = D × (r + s − 1) + B × (1 − s) + C × (1 − r)
```

The runtime uses triangular interpolation for the field. Bridge walk height overrides the sampled ground at a crossing. `routes.json` supplies named site coordinates, roads, encounter anchors, contacts, shrines, relics and bridge X values. `legend.json` supplies ordered story titles, journal objectives, contact lines, collectible names, fragments and site notes. Reordering one array without its companions changes what a player sees at a location.

### Streaming and draw cost

- Divide X and Z by 80 and floor the results to get the tile key. Load a 3 × 3 window around it, covering 240 m per side. Negative coordinates use floor as well. Each new tile uses seed `2221 + tileX × 13391 + tileZ × 7`. The seeded random generator steps with `1664525 × state + 1013904223` modulo 2³².
- The terrain surface has 40 subdivisions per side, 1,681 vertices and 3,200 triangles per tile before other structures. Its two material groups separate paving from mud at sampled road distance 5.9 m, tested at each triangle centroid. The visual tessellation is denser than the four-metre stored height samples.
- The World constructor registers logical shrine, memory, side-event and chest positions before scattering scenery. Placement tests keep details clear of those centers. The start area and the river include special handling. Side courts are constructed from the event anchors. Hunts have ruined gates and uneven walls. Ambush shrines use more intact forms. Their side walls sit roughly 8.3 m either side in Z. Builders skip pieces too close to interactive seeds or primary road space.
- Geometry includes shaped timber, stepped roofs, lathed bells, split bamboo, foliage, cloth pennants, rounded structural details and distant peaks. Pavilions, pagodas, gates, planks, stone lanterns, shrine bases, ruined walls, braziers and breakable stores reuse materials and meshes. Imported rock, tree, shrub, log, statue, fire-pit and fern pieces add detail. The map’s 100 place names do not imply 100 distinct hand-made architectural kits.
- `Batch` collects transforms for shared geometry and materials. Instanced meshes reduce repeated draws. For indexed meshes with at least 3,000 indices, the culler filters instance matrices by camera distance. Its radius is 77 m through 11,000 indices, 57 m up to 15,000 and 35 m above that. The highest group also skips shadow casting. It skips a repeated pass until squared camera displacement reaches 1.4 or a new region invalidates the last view. The loaded tiles supply flat lists of colliders, destructibles, lamp candidates and collectible display objects.
- A background group moves with the hero at Y minus 6 m. Its seeded set has 36 mountain forms at roughly 96–122 m, with a five-level distant pagoda at every fourth form. These scenery silhouettes are visual backdrops. They cannot be followed as distant world coordinates. The river plane is 480 × 35 m, follows X and is shown within 130 m of the river.
- When a tile leaves the window the engine detaches its group and disposes tile-specific ground geometry and instanced resources. Shared source geometry and material caches are reused. A full world restart rebuilds the neighborhood. Treasure and memory visibility checks consult saved IDs, so revisiting a tile does not restore claimed items.

### Collision model

`World.hit` first tests province limits and the bridge rule. It then considers live circular obstacles, using 0.34 m default padding. Axis bounds reject distant circles before a squared distance check. Movement is split into `ceil(length / 0.27)` substeps with a minimum of one. Each substep accepts X and Z separately to allow sliding. The final Y comes from terrain height.

Sight is sampled at intervals no greater than 0.42 m, excluding endpoints, with 0.04 m obstacle padding. Camera tests use their own 0.13 m padding. A visible wall can have a simplified footprint, and the 2D test cannot represent every overhang or opening. The engine does not support free climbing, tall stacked interiors, manual jumping or swimming across the river.

**Adding a site safely.** Back up the original world files. Work in the offline generator for terrain-level changes. Update both the name and the matching note, then check fixed array counts in the validator, UI and journey logic. Move overlapping props, inspect the map, test a course from both directions, cross the nearest bridge and simulate a checkpoint retry. Existing saves refer to positions by array index. Treat reordered IDs as a save migration.

[Back to contents](#contents)

---

## 23 Lighting, materials and screen effects

### Lighting and surface response

The renderer requests a WebGL 2 context and uses an sRGB output path with ACES filmic tone mapping. The scene environment is an equirectangular dusk sky with intensity 0.35. The visible background and exponential fog share `#506778`. The low and high density options take effect when settings are applied. Reflections are environment lighting plus local specular highlights. The water treatment does not trace a live mirror image of every character.

| Light | Values | Purpose |
| --- | --- | --- |
| Directional key | `#9dcaff` · 2.35 · offset (−18, 32, −18) | Tracks the player and casts soft PCF shadows over a 42 × 42 m window. Near/far 1 and 88. Bias −0.00034, normal bias 0.032, radius 2. |
| Hemisphere | Sky `#a6c8e5` · ground `#514749` · 1.11 | Cool upper fill and warmer lower bounce. |
| Rim | `#8cd2ff` · 8 · reach 6 · decay 1.8 | Follows Kesara at (−1, 2.54, 1.14) relative to his feet. |
| Local pool | Seven points, range 10, decay 1.7 | Sorts nearby lamps, picks their positions and color. Attenuates over 28 m and flickers around 15 with amplitude 2.3. |
| Impact flash | One pooled point at hit Y + 1.7 · reach 8 | Copies the effect color and sets initial intensity to 73 × impact power. |

| Scene material | Source | Tint | Optional metalness or emission parameter |
| --- | --- | --- | --- |
| rock | stone | `#989e9a` | — |
| paving | paving | `#b9bfc6` | — |
| mud | mud | `#808679` | — |
| timber | wood | `#977057` | — |
| dark | wood | `#56443e` | — |
| red | wood | `#bd3931` | — |
| fabric | leather | `#da2525` | — |
| brass | leather | `#d89146` | 0.69 |
| roof | stone | `#354754` | 0.39 |
| green | wood | `#566e41` | — |
| leaves | leather | `#53764d` | — |
| wall | cliff | `#9eaaad` | — |
| fire | lit | `#ff812c` | 3 |
| core | lit | `#ffda85` | 4 |
| jade | lit | `#54fbeb` | 2.4 |
| gold | lit | `#ffab44` | 2 |

The wet material shader applies to paving, stone, wood and mud. Instancing transforms feed a shared world-space XZ field. A roughness texture sample and a nested sine pattern produce a smooth mask between 0.37 and 0.61. The absolute vertical component of the geometric surface normal reduces pooling on steep sides. Pooled surfaces darken by up to 35%. Their normal maps blend up to 84% back towards the base normal.

Outside a puddle, roughness is clamped to 0.285–0.83 after division by the wetness coefficient. Fully pooled roughness is `clamp(0.17 / wet, 0.10, 0.25)`. Interpolation mixes those two results across a patch. The global scene environment and individual surface environment multipliers are separate controls.

| Wet setting | Wet coefficient | Surface environment multiplier | Fully pooled roughness |
| --- | --- | --- | --- |
| Low | 0.68 | 0.64 | 0.25 |
| Medium | 1 | 1 | 0.17 |
| High | 1.57 | 1.65 | 0.108 |

### Rain and combat effects

| Density | Factor | Maximum drawn rain points | Active splash instances | Visible sparks from a 65-spark parry request |
| --- | --- | --- | --- | --- |
| Off | 0 | 0 | 0 | 0 |
| Low | 0.28 | 1428 | 45 | 18 |
| Medium | 0.6 | 3060 | 98 | 39 |
| High | 1 | 5100 | 164 | 65 |

Rain uses `THREE.Points`, a custom vertex and fragment shader, randomized speeds from 14 to just under 24, and up to 5,100 starting positions in a 36 × 16 × 36 m volume. The shader wraps the field around the moving player and stretches the streak profile. The horizontal wind offsets use −0.21 times the wrapped height on X and +0.041 times that height on Z. Projected point size is bounded to 3–63 pixels. Ground rings reuse one instanced mesh with a 10-segment ring, opacity 0.26 and color `#9ae0eb`. Splash positions follow surface height plus 0.037 m. Particle density also scales new combat sparks. Turning off the visual rain does not mute the weather stream.

A circular pool of 420 spark records holds position, velocity, remaining life and color. New bursts reuse slots. A pool of 22 shader sigils produces crescent cuts, magic flares and expanding circles. Two ribbon histories sample weapon endpoints while strikes are active. Each retains up to 14 pairs and draws only the needed triangles. Its brightness uses `1.35 + 0.83 × tierIndex` and its inner edge depends on weapon width and tier. Infusion adds warm effects along the blade.

Ghost-Step copies the posed skeleton into a temporary translucent group, disables shadow casting on its meshes and gives it a shared `#057784` material with initial opacity 0.35. It fades in 0.30 s. The oldest ghost is discarded when a sixth would be added. The ghost has no combat body and cannot hit enemies.

### Frame composition

1. Render the full world into the base color and depth target. Half-float color is used when `EXT_color_buffer_float` is available. Otherwise unsigned-byte targets provide a fallback.
2. With bloom enabled, switch the camera to layer 1, set the background black and temporarily suppress shadow recomputation. Render glow-marked objects to their own color and depth target. Restore the normal scene state afterwards.
3. Compare glow and main depths during horizontal filtering to limit glow leakage through occluders. Horizontal and vertical passes use targets with dimensions rounded up from 33% of each full dimension. Each pass offsets samples by 1.35 divided by the corresponding reduced dimension.
4. Sample the main target with optional FXAA. Add 0.42 times the glow texture. When impact chromatic aberration is active, red and blue samples split radially using amplitude `0.024 × hit` and mix weight 0.72. The optional vignette uses a maximum 0.52 attenuation with a smooth radial field from 0.14 to 0.75.
5. Apply tone mapping and output color conversion. Send the final quad to the canvas. Shadow-resolution changes dispose the prior map before reallocating. Resize and scale changes update the camera aspect and the affected targets.

[Back to contents](#contents)

---

## 24 Interface design and sound

### Visual language

The title seal uses 雨, the character for rain. The title and narrative use Cormorant Garamond Bold, labels use Barlow Condensed Bold and numeric information uses DM Mono Regular. These fonts are bundled. The interface is layered over the game canvas. A persistent HUD, full-screen menu, boot panel and FPS display serve different states. The visual identity uses muted jade and gold, a vermilion accent and pale paper text over very dark ink colors.

| CSS token | Release color |
| --- | --- |
| `--jade` | `#89c8bc` |
| `--gold` | `#d2af73` |
| `--paper` | `#f3e6cc` |
| `--red` | `#aa3324` |
| `--fog` | `#b1bcb7` |
| `--ink` | `#091319` |
| `--panel` | `#081115eb` |
| `--edge` | `#bd975447` |

The blurred world uses 5 px blur, brightness 0.43 and saturation 0.78 with a 0.36 s transition. Mist moves on a 13 s alternating cycle. Embers have an 8 s linear cycle with staggered delays. The page reveal uses a 0.38 s paint animation. Tab activation uses a 0.46 s slash. CSS media queries adjust layouts for short and narrow desktop windows. They do not install touch controls.

The menu renderer rebuilds the selected panel, optionally preserves scroll position and resets the reveal class to restart the transition. Its state names include Home, Difficulty, Prologue, How, Fallen, Boon, Passage, Choice, Dawn, Graphics, Combat & Camera, Controls, Audio, Journal, Map and Arsenal. The interaction row changes between nearby cues, combat information and Windstep. The journal counts completed seals, patrols, shrines, places, side missions, treasures and memories. The Arsenal recomputes each tier’s statistics and next purchase from the same weapon and price functions used in combat.

### Audio files and signal flow

The Sound controller creates an AudioContext after a user gesture. It starts two looping media elements and can resume a suspended context. Stream level is `master × channel / 10000`. Defaults give weather 0.3864 and music 0.2691. UI and combat one-shots multiply the same master and channel ratio by the event amplitude. Setting a slider to zero silences that contribution.

| File | Channel | Codec | Hz | Channels | Duration s | Bytes |
| --- | --- | --- | --- | --- | --- | --- |
| storm.ogg | Ambient weather | vorbis | 48000 | 2 | 19 | 289,360 |
| tide.ogg | Music | vorbis | 48000 | 2 | 68 | 1,203,059 |

| Effect ID | Bus | Sound design |
| --- | --- | --- |
| tick | UI | Short 1570 Hz oscillator, 90 ms. |
| brush | UI | Band-pass noise sweeps down over 195 ms with a softer 320 ms ringing layer. |
| bell | UI | Four decaying partials based on 418 Hz, ratios 1, 2.03, 3.17 and 4.43. |
| clang | Combat | Four short metallic partials and a 90 ms filtered noise strike. |
| warn | Combat | Blue warning rises from 388 to 1068 Hz over 410 ms. |
| red | Combat | Red warning falls from 265 to 62 Hz over 540 ms. |
| swing | Combat | A filtered noise sweep from 810 to 4800 Hz over 290 ms. |
| ghost | Combat | Descending noise and a ringing transient. |
| impact / default | Combat | Low falling tone with a short noise layer for weight. |

One-shots use short gain attacks of 5 ms and exponential releases down to 0.0001. A filtered noise event uses a mono random buffer. A tonal event uses an oscillator. The source stops shortly after the programmed lifetime. There is no recorded voice acting. Contact and narrative lines are read visually. If you hear rain while the visual option is Off, change **Audio → Ambient weather** too.

[Back to contents](#contents)

---

## 25 Asset manifest and loading behavior

The following is the complete shipped `public/assets/manifest.json`. Keep a copy before making changes. The five asset groups after `sky` are surfaces, props, characters, placements and motions. JSON keys are case sensitive. File paths resolve against `public/assets/` via the document base URL. They are independent of where the Markdown file lives.

All shipped paths are local. This means the browser can play from the local server without a marketplace connection. Extra example paths in the customization chapter are user-supplied filenames. They are not present in the stock installation.

```json
{
  "version": 1,
  "sky": "surfaces/qwantani_dusk_2_puresky.hdr",
  "surfaces": {
    "paving": {
      "albedo": "surfaces/mossy_cobblestone_Diffuse.jpg",
      "normal": "surfaces/mossy_cobblestone_nor_gl.jpg"
    },
    "stone": {
      "albedo": "surfaces/mossy_stone_wall_Diffuse.jpg",
      "normal": "surfaces/mossy_stone_wall_nor_gl.jpg"
    },
    "mud": {
      "albedo": "surfaces/forest_ground_04_Diffuse.jpg",
      "normal": "surfaces/forest_ground_04_nor_gl.jpg"
    },
    "wood": {
      "albedo": "surfaces/medieval_wood.jpg"
    },
    "leather": {
      "albedo": "surfaces/brown_leather.jpg"
    },
    "cliff": {
      "albedo": "surfaces/aerial_rocks_02_Diffuse.jpg",
      "normal": "surfaces/aerial_rocks_02_nor_gl.jpg"
    }
  },
  "props": {
    "tree": {
      "file": "models/tree_small_02/tree_small_02.gltf",
      "scale": 1
    },
    "pine": {
      "file": "models/island_tree_01/island_tree_01.gltf",
      "scale": 1
    },
    "cliff": {
      "file": "models/rock_face_01/rock_face_01.gltf",
      "scale": 1
    },
    "shrub": {
      "file": "models/shrub_03/shrub_03.gltf",
      "scale": 1
    },
    "fern": {
      "file": "models/fern_02/fern_02.gltf",
      "scale": 1
    },
    "boulder": {
      "file": "models/rock_07/rock_07.gltf",
      "scale": 1
    },
    "burner": {
      "file": "models/stone_fire_pit/stone_fire_pit.gltf",
      "scale": 1
    },
    "idol": {
      "file": "models/horse_statue_01/horse_statue_01.gltf",
      "scale": 1
    },
    "log": {
      "file": "models/dead_tree_trunk/dead_tree_trunk.gltf",
      "scale": 1
    }
  },
  "characters": {
    "Kesara": {
      "file": "models/Kesara.glb",
      "profile": "orun"
    },
    "Vey": {
      "file": "models/Vey.glb",
      "profile": "orun"
    },
    "Sova": {
      "file": "models/Sova.glb",
      "profile": "orun"
    },
    "Rahu": {
      "file": "models/Rahu.glb",
      "profile": "orun"
    },
    "Nila": {
      "file": "models/Nila.glb",
      "profile": "orun"
    },
    "Thorn": {
      "file": "models/Thorn.glb",
      "profile": "orun"
    },
    "Tavi": {
      "file": "models/Tavi.glb",
      "profile": "orun"
    },
    "Storm": {
      "file": "models/Storm.glb",
      "profile": "orun"
    }
  },
  "placements": [],
  "motions": {}
}
```

### What the loader requires

The manifest is requested first. The loader creates a job queue for the terrain data, route and legend JSON, each prop, the surface sets, original and optional replacement rigs, motion overrides and the sky. Six asynchronous workers consume queued jobs. Progress is completed jobs divided by total jobs. A late, large resource can therefore hold the progress bar near the end. Direct fetches use a 90-second same-origin timeout and 12 seconds elsewhere. A non-success HTTP response rejects the request.

The glTF loader receives the model’s directory as the base for sidecars. Keep the folder structure of an unpacked glTF intact. Static prop parts retain geometry, material and a copy of their world transform. Alpha-tested foliage is set double-sided with ordinary transparency disabled. A prop can optionally select a surface key if it has suitable UVs.

| Input | Failure behavior | Repair |
| --- | --- | --- |
| Manifest, route or legend JSON, terrain DAT | Startup depends on valid files. | Restore exact names, valid JSON, aligned arrays and the full binary. |
| Built-in GLBs | Loaded as required bases, including when an override is present. | Keep all eight originals and their keys. |
| Replacement body | Optional. Failed download, missing skinned mesh or no recognized right hand selects the base. | Verify the skeleton, spelling and right-hand name. |
| External move | Optional. Failure falls through to other clip sources. | Verify source rig and exact clip name. If the requested name is absent, the first available animation may be used. |
| Static prop | A failed optional prop is omitted. | Restore its buffers and images, or use a single embedded GLB. |
| PBR channel | Each missing or failed channel is filled from generated maps. Other channels stay intact. | Check albedo, normal, roughness and ao paths individually. |
| HDR sky | The fallback is a generated 512 × 256 horizon texture. | Use an equirectangular Radiance HDR file with a valid header. |
| Fonts, browser modules and audio | Outside the material fallback path. Font substitution, missing audio or a startup failure are possible. | Restore the packaged files and correct MIME types. |

The loader exports an `issues` list for diagnostics. Fallback can keep optional content playable while a browser still reports a failed request. The stock manifest does not point at demonstration URLs. A successful start with a missing custom prop is not proof that the prop was imported.

### Surface map pipeline

`albedo` uses sRGB. `normal` uses an OpenGL tangent-space normal map. `roughness` reads the green channel and `ao` reads red. Normal and scalar maps are data and remain linear. A compatible ORM image can serve as both roughness and AO. The blue channel is not automatically used for an additional metalness map through those fields.

The supplied images load with vertical flip and a high-quality resize to width 1024. Texture wrap repeats on S and T and anisotropy is 4. All six standard surface keys are requested even if the custom manifest is sparse. Missing channels use 512 × 512 seeded arrays. The generator combines periodic fields on grid scales from 4 through 512, derives surface variation and normal detail, and produces the four compatible texture inputs. Mipmapping uses trilinear minification. Wood and leather intentionally rely on synthesized channels beyond their supplied albedos.

| Surface | Shipped albedo and size | Shipped normal and size | Synthesized channels |
| --- | --- | --- | --- |
| paving | mossy_cobblestone_Diffuse.jpg · 1024 × 1024 | mossy_cobblestone_nor_gl.jpg · 1024 × 1024 | roughness, ao |
| stone | mossy_stone_wall_Diffuse.jpg · 1024 × 1024 | mossy_stone_wall_nor_gl.jpg · 1024 × 1024 | roughness, ao |
| mud | forest_ground_04_Diffuse.jpg · 1024 × 1024 | forest_ground_04_nor_gl.jpg · 1024 × 1024 | roughness, ao |
| wood | medieval_wood.jpg · 1024 × 1024 | Generated | normal, roughness, ao |
| leather | brown_leather.jpg · 1024 × 1024 | Generated | normal, roughness, ao |
| cliff | aerial_rocks_02_Diffuse.jpg · 1024 × 1024 | aerial_rocks_02_nor_gl.jpg · 1024 × 1024 | roughness, ao |

[Back to contents](#contents)

---

## 26 Models, skeletons and motion catalog

The following figures are calculated from the glTF accessors and skin arrays in the release. Vertices count POSITION entries across mesh primitives. Triangles use the triangle-list index count divided by three or the unindexed vertex equivalent. These are per source asset and exclude duplicated world instances, post-processing, shadows and additional weapons. Reused accessors can be counted by multiple primitives. The figures describe mesh data. FPS also depends on the scene and device.

| Character | Primitives | Vertices | Triangles | Skin joints | Clips inside GLB | Bytes |
| --- | --- | --- | --- | --- | --- | --- |
| Kesara | 1 | 91,749 | 40,722 | 65 | 29 | 7,390,768 |
| Vey | 1 | 58,005 | 29,474 | 65 | 0 | 4,086,904 |
| Sova | 1 | 58,437 | 29,618 | 65 | 0 | 4,116,280 |
| Rahu | 1 | 64,797 | 31,738 | 65 | 0 | 4,548,764 |
| Nila | 1 | 60,453 | 30,290 | 65 | 0 | 4,253,368 |
| Thorn | 1 | 66,573 | 32,330 | 65 | 0 | 4,669,528 |
| Tavi | 1 | 56,697 | 29,038 | 65 | 0 | 3,997,960 |
| Storm | 1 | 69,213 | 33,210 | 65 | 0 | 4,849,048 |

### Character material palette

Each row gives the four named channels in the built-in costume palette. The shader also handles skin, hair, shadow, bright red and cyan accents. The native robe path derives per-vertex details and layers textile, metal and emissive responses. Custom humanoids use cloned material instances from their own GLB.

| Rig | Fabric | Thread | Iron | Brass |
| --- | --- | --- | --- | --- |
| Kesara | `#16212b` | `#b21610` | `#171e26` | `#bfa071` |
| Nila | `#16222b` | `#146575` | `#131b29` | `#be9354` |
| Vey | `#202732` | `#58100e` | `#3c4651` | `#b1986d` |
| Rahu | `#301814` | `#ff3c0d` | `#262027` | `#af7036` |
| Sova | `#5b1920` | `#ab210f` | `#282532` | `#e9b653` |
| Thorn | `#122c2a` | `#17ffbd` | `#132622` | `#c8ad76` |
| Storm | `#1b1124` | `#9462fe` | `#1e1f2a` | `#c5d8d6` |
| Tavi | `#2b484b` | `#db9032` | `#272433` | `#ceaa5a` |

### Static glTF prop sources

| Prop ID | Source model | Primitives | Vertices | Triangles | Images | Buffers |
| --- | --- | --- | --- | --- | --- | --- |
| tree | tree_small_02 | 3 | 6,096 | 4,907 | 9 | 1 |
| pine | island_tree_01 | 3 | 6,206 | 4,931 | 9 | 1 |
| cliff | rock_face_01 | 1 | 1,141 | 1,799 | 3 | 1 |
| shrub | shrub_03 | 4 | 3,629 | 4,395 | 3 | 1 |
| fern | fern_02 | 4 | 4,337 | 6,232 | 3 | 1 |
| boulder | rock_07 | 1 | 716 | 1,099 | 3 | 1 |
| burner | stone_fire_pit | 1 | 760 | 1,100 | 3 | 1 |
| idol | horse_statue_01 | 2 | 2,548 | 3,880 | 3 | 1 |
| log | dead_tree_trunk | 1 | 1,201 | 1,798 | 3 | 1 |

### Shared animation library

Kesara’s base GLB contains the shared motion library. An empty animation array in another bundled rig is expected. The runtime builds actions against the shared clips and each cloned skeleton. These are source durations before playback-rate changes, attack offsets, crossfades or early cancellation. The key count adds input sample counts over the animation’s samplers. A bundled spare is available in the GLB even if there is no active button or AI state for it.

| Clip ID | Source seconds | Channels | Sample keys | First tip peak s | Use |
| --- | --- | --- | --- | --- | --- |
| `A_TPose` | 2.500 | 66 | 132 | — | Bind and reference pose. |
| `Death01` | 2.400 | 66 | 2168 | — | Enemy death and player defeat. |
| `Hit_Chest` | 0.333 | 66 | 507 | — | Player damage response. |
| `Hit_Head` | 0.433 | 66 | 609 | — | Bundled alternate hit. |
| `Idle_Loop` | 2.500 | 66 | 658 | — | Contact idle and animation fallback. |
| `Idle_Talking_Loop` | 2.933 | 66 | 1521 | — | Bundled conversation motion. |
| `Jog_Fwd_Loop` | 0.933 | 66 | 601 | — | Combat travel and enemy pursuit. |
| `Punch_Cross` | 1.000 | 66 | 537 | 0.233 | Twin and spear second cuts. |
| `Punch_Jab` | 0.867 | 66 | 489 | — | Bundled alternate punch. |
| `Roll` | 1.467 | 66 | 1496 | — | Directional dodge or backstep. |
| `Spell_Simple_Idle_Loop` | 2.100 | 66 | 399 | — | Bundled casting stance. |
| `Spell_Simple_Shoot` | 0.500 | 66 | 566 | — | Mystic art launch. |
| `Sprint_Loop` | 0.667 | 66 | 468 | — | Open travel and Windstep. |
| `Sword_Attack` | 1.533 | 66 | 914 | 0.413 | Heavy actions, spear surge and several chains. |
| `Sword_Idle` | 1.667 | 66 | 836 | — | Default armed stance and reset. |
| `Walk_Loop` | 1.333 | 66 | 836 | — | Patrol return and idle travel. |
| `Hit_Knockback` | 0.833 | 66 | 928 | — | Guard break. |
| `Idle_FoldArms_Loop` | 2.500 | 66 | 565 | — | Bundled alternate idle. |
| `Idle_Lantern_Loop` | 2.500 | 66 | 626 | — | Bundled alternate idle. |
| `Melee_Hook` | 0.467 | 66 | 404 | 0.265 | Twin fourth and beast pattern. |
| `Sword_Block` | 1.233 | 66 | 1086 | — | Held guard, deflect and enemy windup. |
| `Sword_Dash` | 1.567 | 66 | 1574 | 0.331 | Several chains and enemy patterns. |
| `Sword_Heavy_Combo` | 4.333 | 66 | 3072 | 0.5 | Odachi fourth, odachi surge and execution. |
| `Sword_Regular_A` | 0.433 | 66 | 472 | 0.266 | Katana, twins and swift pattern. |
| `Sword_Regular_B` | 0.533 | 66 | 559 | 0.265 | Several chains, swift and elite patterns. |
| `Sword_Regular_C` | 2.000 | 66 | 1461 | 0.663 | Breaker, several chains, katana surge and heavy pattern. |
| `Sword_Regular_Combo` | 3.000 | 66 | 2342 | 0.737 | Twin surge. |
| `Zombie_Idle_Loop` | 1.333 | 66 | 1279 | — | Bundled monster idle. |
| `Zombie_Scratch` | 1.800 | 66 | 2006 | 0.56 | Beast attack. |

`Actor.play` resets or reuses the selected action, sets effective time scale and weight, configures repeat or one-shot playback and crossfades different actions over **0.078 s**. A one-shot clamps at its end. A missing action tries `Idle_Loop`. During a swing the source start time is clamped between zero and 62% of the clip duration using `peak − playbackRate × desiredImpactTime`. Ordinary player swings request impact at 42.5% of the authored action length. The peak constants in the table belong to the bundled moves. Check a replacement’s contact frame before assuming that its visible blade and damage agree.

The actor body is a SkeletonUtils clone. The animation mixer belongs to that body. The node controls world position and facing. The model can apply its own vertical lift, Y-axis rotation and scale. A circular contact shade sits under the actor. Weapon models are cached by slot and level. Equipping detaches the prior hand objects and attaches the chosen model to the right hand or both hands for twins. A missing left hand can place both weapons on the same fallback attachment. Verify both wrists.

### Native joint names and retarget mapping

The stored order of the 65 native skin joints is shown here. This is the glTF skin array order. Parent relationships come from node children and inverse bind matrices.

| Indices | Bone names |
| --- | --- |
| 0–7 | `root`, `pelvis`, `spine_01`, `spine_02`, `spine_03`, `neck_01`, `Head`, `clavicle_l` |
| 8–15 | `upperarm_l`, `lowerarm_l`, `hand_l`, `index_01_l`, `index_02_l`, `index_03_l`, `index_04_leaf_l`, `middle_01_l` |
| 16–23 | `middle_02_l`, `middle_03_l`, `middle_04_leaf_l`, `pinky_01_l`, `pinky_02_l`, `pinky_03_l`, `pinky_04_leaf_l`, `ring_01_l` |
| 24–31 | `ring_02_l`, `ring_03_l`, `ring_04_leaf_l`, `thumb_01_l`, `thumb_02_l`, `thumb_03_l`, `thumb_04_leaf_l`, `clavicle_r` |
| 32–39 | `upperarm_r`, `lowerarm_r`, `hand_r`, `index_01_r`, `index_02_r`, `index_03_r`, `index_04_leaf_r`, `middle_01_r` |
| 40–47 | `middle_02_r`, `middle_03_r`, `middle_04_leaf_r`, `pinky_01_r`, `pinky_02_r`, `pinky_03_r`, `pinky_04_leaf_r`, `ring_01_r` |
| 48–55 | `ring_02_r`, `ring_03_r`, `ring_04_leaf_r`, `thumb_01_r`, `thumb_02_r`, `thumb_03_r`, `thumb_04_leaf_r`, `thigh_l` |
| 56–63 | `calf_l`, `foot_l`, `ball_l`, `ball_leaf_l`, `thigh_r`, `calf_r`, `foot_r`, `ball_r` |
| 64–64 | `ball_leaf_r` |

The normalizer lowercases a bone name, strips a namespace ending with a pipe or colon, removes a leading Mixamo prefix and numeric suffix on that prefix, and drops non-alphanumeric characters. It then uses these aliases. Unlisted canonical names are retained.

| Normalized alias | Target | Normalized alias | Target |
| --- | --- | --- | --- |
| hips | pelvis | spine | spine01 |
| spine1 | spine02 | spine2 | spine03 |
| neck | neck01 | rightshoulder | clavicler |
| leftshoulder | claviclel | rightarm | upperarmr |
| leftarm | upperarml | rightforearm | lowerarmr |
| leftforearm | lowerarml | righthand | handr |
| lefthand | handl | rightupleg | thighr |
| leftupleg | thighl | rightleg | calfr |
| leftleg | calfl | rightfoot | footr |
| leftfoot | footl | righttoebase | ballr |
| lefttoebase | balll | — | — |

For example, `mixamorigRightHand` goes through `righthand` to `handr`, as does a native `hand_r` after normalization. External motion adaptation takes matched quaternion tracks and transforms their orientations using source and destination bind frames. It skips the root and non-quaternion tracks. Authored game movement remains responsible for displacement. Highly unusual rest poses, swapped axes, roll differences or extra twist bones may still need a manual retargeting pass.

[Back to contents](#contents)

---

## 27 Custom character, prop and texture recipes

These are optional examples. Use a working copy and keep the original assets. Each JSON example is a value or a small member set to merge at the indicated location. Do not replace the entire shipped manifest with an example. Only set example paths after copying the corresponding files. Generated or downloaded source files remain your responsibility to review for redistribution permission.

### Prepare a working directory

From the project root in Command Prompt, create the directory and keep a manifest copy outside the served folder. Use a different backup name if you already have one.

```bat
if not exist "public\assets\custom" mkdir "public\assets\custom"
if not exist "manifest-before-custom.json" copy "public\assets\manifest.json" "manifest-before-custom.json"
dir "public\assets\custom"
```

### Replace Kesara or another existing slot

1. Prepare a standard, uncompressed glTF 2.0 binary character. Embed textures, mesh and skeleton. Use Y up, local +Z forward, metre scale, soles at the origin and a neutral rest pose. Bind the mesh with at most four influences per vertex. Keep both hands empty. Export the skeleton as well as the mesh.
2. Copy the finished file to `public/assets/custom/Kesara-custom.glb`. Preserve `public/assets/models/Kesara.glb`. The original contains the common animation set.
3. Replace only the value of `characters.Kesara` with the object below. Remove the `clips` aliases if the model has no embedded GuardIdle and Run clips. Repeat for another existing slot by changing its own entry. A new identifier alone will not create an NPC or a new spawn rule.

```json
{
  "file": "custom/Kesara-custom.glb",
  "profile": "humanoid",
  "scale": 1,
  "yaw": 0,
  "lift": 0,
  "grip": {
    "handr": { "position": [-0.052, 0.097, 0], "rotation": [0, 0, 0], "scale": 1 },
    "handl": { "position": [0.052, 0.097, 0], "rotation": [0, 0, 0], "scale": 1 }
  },
  "clips": { "Sword_Idle": "GuardIdle", "Sprint_Loop": "Run" }
}
```

Use the `humanoid` profile in this example. The `orun` profile expects the native vertex encoding. Angles are in radians. The supplied right-hand offset is −0.052, 0.097, 0 and the left is 0.052, 0.097, 0. Rotation is a three-component Euler array. Blade direction is local positive Z. Change the grip’s scale only after checking the hand bone’s own unit scale. Adjust lift to correct a global vertical offset, then inspect bent knees, planted feet and shoulder clearance through a complete guard and spin.

For built-in costumes the robe shader decodes a material index from the red vertex channel. Codes 3 and 4 supply metallic detail. Codes 9 and 10 enable emission. Code 2 also emits on Rahu, Thorn and Storm. A replacement in the humanoid profile keeps its authored materials.

The initial acceptance gate requires both a skinned mesh and a bone whose lowercase letter-only name ends in `righthand` or `handr`. A plain static mesh fails this check. Acceptance does not certify that every body joint or imported clip is compatible. Restore the original slot if the custom rig behaves incorrectly.

### Override one move globally

Place a self-contained animation GLB with its source skeleton at `public/assets/custom/cut.glb`. For a clip named Cut, the following object is the value of `motions`. Merge with any existing overrides. Converting FBX or BVH and retargeting in an authoring tool is a separate export step.

```json
{
  "Sword_Regular_A": { "file": "custom/cut.glb", "clip": "Cut" }
}
```

The loader looks for the requested external clip, falling back to the first clip in that file if necessary. For each native slot the actor prefers an adapted global motion, then a matching named clip in the model, then the base animation adapted as needed. The result is cached for that rig. A global change to a shared sword move can also alter enemies. To customize only one body, use that body’s `clips` mapping. If the cut lands too early, trim or shift the source before changing the entire combat schedule.

### Place a solid statue near the opening

Put a static uncompressed model at `public/assets/custom/lion.glb`. Bake transforms and include texture sidecars if using unpacked glTF. This runtime has no additional Draco, meshopt-compressed glTF or KTX2 decoder configured. The offline vertex optimizer used to produce the shipped models serves a different purpose.

Merge the following object’s member into `props`.

```json
{
  "lion": {
    "file": "custom/lion.glb",
    "scale": 1
  }
}
```

Append the following array’s entry to `placements`. If the shipped array is still empty you can use this entire value.

```json
[
  { "prop": "lion", "x": -3.4, "z": 4640, "scale": 1, "yaw": 1.57, "lift": 0, "radius": 0.65 }
]
```

Scale multiplies the prop definition’s scale. Yaw uses radians. Lift is relative to terrain. A nonzero radius creates a circular collider. Omit radius for decorative pieces. A missing optional mesh can still leave the placement’s explicit collider, so inspect the spot in play. The example is about 8.7 m from the initial player point. Test approaching it, sliding around it and looking over it before replicating it across the world.

### Replace a material or sky

Copy the four image files you own into the custom directory. Replace a value such as `surfaces.paving` with this object.

```json
{
  "albedo": "custom/path-color.jpg",
  "normal": "custom/path-normal-gl.png",
  "roughness": "custom/path-roughness.jpg",
  "ao": "custom/path-ao.jpg"
}
```

Use a normal map with an OpenGL green-channel convention. An inverted normal can make recesses appear raised. The optional `surface` member of a UV-mapped prop can choose a named set. A new arbitrary name does not automatically receive the custom wet shader, whose application is limited to the four surface IDs listed earlier. For the sky replace the `sky` string with the relative path to your 2:1 equirectangular Radiance HDR file.

Poly Haven, ambientCG, Quaternius, OpenGameArt, Sketchfab, CGTrader, Fab and Mixamo distribute assets under differing terms and in different formats. Inspect each model’s permitted uses and notices. Files a player can download from a website and raw source files in a public Git repository are separate distribution decisions. Avoid expiring asset links, sign-in pages and marketplace HTML. An optional HTTPS address must return the actual binary with cross-origin permission. Multi-file glTF is easiest to maintain under one local folder.

### Validate one change at a time

```bat
npm run build
npm test
npm start
```

Check the browser Network tab for failed sidecars, reload without the cache, inspect all four weapons, perform each attack type, cast all three arts, enter and leave a checkpoint, then retest the affected fight. Test third-party skins for foot sliding, eyes and hair transparency, overlapping cloth, wrong grip scale and motion-blend snaps. Refreshing a running browser is necessary for a manifest change. If you decide to revert, copy the saved original back only after preserving later edits you want to keep.

### Optional offline Workshop

The Windows browser game does not require this step. The supplied Workshop is a separate development pipeline. On a Linux or compatible Bash environment with Python 3, NumPy, SciPy and g++ already installed, run the desired command from the project root. The first rebuilds the character set. The second bakes terrain and routes. These are Bash commands for that environment only.

```bash
bash Workshop/rebuild.sh
python3 Workshop/province.py
```

`rebuild.sh` compiles the included vertex-cache optimizer and track helper, then invokes `wardrobe.py` for indices 0–7. The optional input GLBs are `base.glb`, `motion.glb` and `extra.glb` under `Workshop/deps/`. `province.py` creates height and road-distance data with a corresponding route layout. Inspect `Workshop/built/` first. No regenerated output needs to overwrite the live release automatically. Keep the legend aligned and rerun all relevant checks before copying an edited set into the runtime. The hosting directory excludes the Workshop and its compiled helpers.

[Back to contents](#contents)

---

## 28 Building, serving and regression checks

The project root is the folder containing `package.json`. The standard package uses ES modules and has no production install step. The exact scripts and minimum engine version are recorded here.

```json
{
  "name": "orun-the-debt-of-rain",
  "private": true,
  "type": "module",
  "version": "0.5.0",
  "engines": {
    "node": ">=22.15.0"
  },
  "scripts": {
    "start": "node tools/serve.mjs",
    "dev": "node tools/serve.mjs",
    "build": "node tools/build.mjs",
    "test": "node checks/route.mjs",
    "test:browser": "node checks/browser.mjs"
  }
}
```

| CMD command | Runs | Expected behavior |
| --- | --- | --- |
| `npm run build` | `tools/build.mjs` | Validates the current static folder. Produces a file count and the largest asset. There is no dist folder. |
| `npm test` | `checks/route.mjs` | Executes a terrain and road simulation in Node. |
| `npm start` | `tools/serve.mjs` | Runs the local static server on the default loopback port. |
| `npm run dev` | `tools/serve.mjs` | Equivalent server command. No automatic refresh or hidden bundler. |
| `npm start -- 5174` | Same server with numeric argument | Changes the local port. Open the printed address. |
| `PlayWeb.cmd` | Checks Node, sets its project folder, calls `node tools/serve.mjs --open` | Windows shortcut for launching a browser. |
| `npm run test:browser` | `checks/browser.mjs` and `checks/play.mjs` | Optional scripted browser checks. Requires a browser and Playwright Core. |

### Server behavior

The local server binds to `127.0.0.1`. It serves the resolved `public/` folder, maps the root to `index.html` and checks the real filesystem path. This is a local development server. Use a static host for public access. It supports GET and HEAD, returns 405 for unsupported methods, serves a single explicit-start byte range with 206, handles invalid ranges with 416 and uses `Cache-Control: no-cache`. Byte-range support matters for media seeking. The explicit MIME map covers HTML, CSS, JavaScript, JSON, fonts, common image and audio formats, GLB, glTF, text and SVG. Other binary formats use `application/octet-stream`.

### What was checked for this handbook

- The original 91,180,978-byte archive was matched to the release fingerprint. All 183 extracted files were compared with the release files. The handbook is a separate companion. It has not been inserted into that archive.
- On Node 24.24.0, `npm run build` passed on the extracted project. The validator reported **113 local dependencies**, **118 public files**, **94.7 MiB** total and **17.9 MiB** for the largest file.
- `npm test` also passed on the extracted project. It stepped through a collision-enabled route at 0.5 m increments to all ten story goals and observed main shrines 0–9. It reported 10,052 m at the tenth target. It also verified every landmark, shrine, memory and quest endpoint in the route calculation and checked the nine-tile window.
- A separate documentation check loaded the shipped Province, Journey and World logic and tested 260 logical centers using the collision query. The set comprised 100 landmarks, 30 shrines, 20 memories, 60 fixed enemy anchors and 50 quest or chest points. None of those centers were blocked at the default query padding. These are center checks. Full traversal of every possible approach was outside their scope.
- The atlas, quest coordinates, names, prices, settings, key codes and weapon tier values were assembled from shipped data and game logic. GLB and glTF tables use the shipped mesh and animation metadata. The 50 older patrol entries were matched by coordinate. In 37 cases their older label differed from the live name.

### Earlier release verification

The original release verification recorded successful reads of all 118 public URLs with byte matches and a range check. A separate controlled Chromium session ran the 94 named assertions below, performed an actual WebGL 2 output read and recorded no browser errors or HTTP failures in that run. The environment was Linux with software WebGL. It did not measure the frame rate of a specific Windows laptop.

An additional session used browser clicks for the title, oath and prologue. It checked pointer capture and release, Escape, resume, wheel switching, right click, rebinding W to Z, tracking the first hunt, reload persistence and readiness of both audio streams. Invalid custom image, HDR and body bytes exercised the four 512 × 512 texture fallback channels, a substitute sky and a retained original fighter. Another skinned body and an external motion slot were accepted. The optional wardrobe rebuild reproduced the eight bundled character GLBs byte for byte.

The two JPEGs under `Preview/` are canvas captures without the HTML HUD. The Storm Eater capture used scripted chapter selection. They illustrate art direction. They cannot establish full playthrough balance or hardware performance.

### Repeat the optional browser test

```bat
npm install --no-save --package-lock=false playwright-core
npm run test:browser
```

The first command needs access to the package registry and installs the optional developer dependency into the local project. It does not download the Chrome browser. If Chrome is installed in a nonstandard location, point to the actual executable. Example for the common system-wide install in CMD follows.

```bat
set "CHROME_PATH=C:\Program Files\Google\Chrome\Application\chrome.exe"
if exist "%CHROME_PATH%" npm run test:browser
```

The test launches an isolated headless Chromium session, uses its own loopback port and a 1040 × 585 viewport, and allows up to 150 seconds per page operation. It collects page errors, console errors and responses with status 400 or higher. The harness controls animation scheduling for deterministic ticks, advances selected encounter states with scripted damage, and explicitly draws a frame with infusion before reading a pixel and validating WebGL error state. The normal player profile is separate.

### All 94 recorded browser assertions

Numbers correspond to the order in the release test log. Names containing a zero-based number refer to internal weapon or story indices. These are assertion labels. A scripted boss win verifies progression. Surviving a full manual duel is a separate test.

| No. | Assertion | No. | Assertion |
| --- | --- | --- | --- |
| 1 | local assets | 48 | crescent |
| 2 | WebGL2 | 49 | shadow |
| 3 | right hand | 50 | infusion |
| 4 | skeletal clips | 51 | defeat |
| 5 | province | 52 | retry |
| 6 | treasure and side missions | 53 | hunt spawns |
| 7 | keyboard movement | 54 | hunt resolved |
| 8 | chest | 55 | ambush spawns |
| 9 | weapon upgrade | 56 | ambush resolved |
| 10 | persistent tier | 57 | story rig 0 |
| 11 | Journal | 58 | story progress 0 |
| 12 | Map | 59 | story rig 1 |
| 13 | Arsenal | 60 | story progress 1 |
| 14 | Graphics | 61 | story rig 2 |
| 15 | Combat & Camera | 62 | story progress 2 |
| 16 | Controls | 63 | story rig 3 |
| 17 | Audio | 64 | story progress 3 |
| 18 | rebind | 65 | boon 3 |
| 19 | preset 0 | 66 | story rig 4 |
| 20 | preset 3 | 67 | story progress 4 |
| 21 | preset 2 | 68 | story rig 5 |
| 22 | preset 1 | 69 | story progress 5 |
| 23 | Windstep interrupts at first patrol | 70 | story rig 6 |
| 24 | windup inert | 71 | story progress 6 |
| 25 | active hit | 72 | story rig 7 |
| 26 | no repeated hits | 73 | story progress 7 |
| 27 | RMB weave | 74 | boon 7 |
| 28 | chain 1 | 75 | story rig 8 |
| 29 | chain 2 | 76 | story progress 8 |
| 30 | chain 3 | 77 | story rig 9 |
| 31 | chain 4 | 78 | story progress 9 |
| 32 | switch 1 | 79 | choice |
| 33 | switch 2 | 80 | ending |
| 34 | switch 3 | 81 | trial |
| 35 | switch 0 | 82 | trial next opponent |
| 36 | switch recovery cap | 83 | memory pickup |
| 37 | blue perfect deflect | 84 | shrine save |
| 38 | blue ghost | 85 | shrine travel |
| 39 | hit-stop | 86 | destructible |
| 40 | afterimage lifespan | 87 | 120 ms warp |
| 41 | killer bypass | 88 | parry recovery cancel |
| 42 | red ghost | 89 | paired twin cuts |
| 43 | guard | 90 | ribbon active |
| 44 | cancel recovery | 91 | ribbon end |
| 45 | guard break | 92 | audio persistence |
| 46 | finisher | 93 | reset options |
| 47 | surge | 94 | humanoid track remap |

### Manual acceptance plan before a public build

| Pass | Actions | Acceptance condition |
| --- | --- | --- |
| Cold start | Open an uncached deployment, wait for startup and click through the prologue. | All files resolve. Audio starts on interaction. Mouse capture works. |
| Traversal | Travel the main route, cross a bridge, visit both side types and manually leave a road. | Ground contact remains stable. A blocked route exits cleanly and manual steering works. |
| Combat | Test gold, blue and red on all timing settings, with the four weapons. | Cues agree with damage, defense, recovery and trail behavior. |
| Crowd | Trigger an ambush and change focus with Tab and a horizontal flick. | Both attackers remain visible. The mission pays once after both fall. |
| Economy | Buy upgrades with exact, insufficient and surplus resources. | No negative resources. Slot tier stays correct after travel, reload and retry. |
| Persistence | Rest, reload, die, retry, collect a memory, reload again. | The expected checkpoint, loot, notes, cleared IDs and maximum HP persist. |
| Choices | Reach both boon cards, finish each ending on separate journeys, enter the trial. | Choice cards recover after a reload. Both ending flags and repeat play behave correctly. |
| Hardware | Try each preset at the intended resolution. Test a dense village, rain, an ambush and a boss surge. | Record actual frame times, stalls, heat and stability. Do not assume a universal rate. |
| Assets | Exercise every custom character with all weapons, movement and both target hands. | No missing sidecars, hard pose snaps, invisible hands or clearly offset hit timing. |
| Host | Refresh the production root and inspect a GLB, terrain DAT, a texture and each OGG. | Correct types, binary lengths, audio access and HTTPS behavior. |

[Back to contents](#contents)

---

## 29 GitHub and public hosting

The site is static. Only `public/` must reach the web root. The editable archive contains large optional references, tests, story notes and Workshop sources. Keep a separate local or private backup of the whole project. Hosting the game makes the files in its delivered website accessible to visitors. This guide describes publication. No GitHub push, host deployment or purchase is performed by the handbook.

### Prepare Git in Command Prompt

Run the checks first. If `git --version` fails, install Git and reopen the terminal. Skip the installation command if Git is already installed.

```bat
git --version
```

```bat
winget install --id Git.Git -e
```

Create an [empty GitHub repository](https://github.com/new) named `orun-desktop`. Leave its initialization checkboxes off for this new-repository workflow. The example publishes the working website, checks, tooling and supporting docs. It deliberately leaves the Workshop inputs, character references and ZIP outside this particular commit. Review raw source redistribution terms before adding any of those separately. The original archive remains the complete development backup.

Run the following only for a new repository. In an existing checkout, inspect `git status` and `git remote -v` and use the update procedure below. The prompts accept your name, commit email and the actual HTTPS repository URL. Do not enter credentials in the repository address.

```bat
git init -b main
set /p "AUTHOR=Enter your Git author name and press Enter "
set /p "MAIL=Enter your Git commit email and press Enter "
git config user.name "%AUTHOR%"
git config user.email "%MAIL%"
git add .gitignore .gitattributes public tools checks package.json vercel.json PlayWeb.cmd README.md PUBLISH.md ASSETS.md CHECKS.md Story Preview
git status
git diff --cached --stat
```

Review the staged files. Confirm there are no secrets, private backups, temporary files or unlicensed custom assets. After reviewing, create the commit and push it to the empty repository. Complete GitHub authentication when Git requests it.

```bat
git commit -m "Release Orun desktop web 0.5"
set /p "REPO=Paste the empty GitHub repository HTTPS URL and press Enter "
git remote add origin "%REPO%"
git remote -v
git push -u origin main
```

### Hosting settings at a glance

| Setting | Cloudflare Pages | Vercel |
| --- | --- | --- |
| Project | Pages project connected to GitHub | Import GitHub project |
| Root | Repository root | Repository root |
| Framework | No framework | Other / no framework |
| Build | Leave blank for prebuilt static files after local validation. | `npm run build` |
| Output directory | `public` | `public` |
| Production branch | `main` | `main` |
| Game secrets or database | None | None |
| Verification | Test assigned HTTPS address and Network panel. | Test assigned HTTPS address and Network panel. |

**Cloudflare Pages.** This is a good fit for the existing static directory. Start from the [Cloudflare dashboard](https://dash.cloudflare.com/), open Workers & Pages, create a Pages project through [Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/), authorize the chosen GitHub repository and apply the table values. Deploy, then open the assigned URL. The 17.9 MiB terrain file fits the 25 MiB individual asset limit in the [Pages limits reference](https://developers.cloudflare.com/pages/platform/limits/) checked for this guide. Recheck before including larger assets.

**Vercel.** Use [Import Project](https://vercel.com/new), choose the GitHub repository, set its root and inspect its detected build output. If asked for a Node version, use 24. The included `vercel.json` is reproduced below. Review [Vercel’s project configuration](https://vercel.com/docs/project-configuration/vercel-json) and [Hobby plan terms](https://vercel.com/docs/plans/hobby) for your intended use. Deploy and verify the production URL.

```json
{ "buildCommand": "npm run build", "outputDirectory": "public", "framework": null }
```

Pick one stable public domain for players. Each different origin has separate browser saves. The complete shipped public tree is approximately 94.7 MiB before transfer compression and cache reuse. A first visit’s actual download depends on requests and caching. As a planning example, 100 full uncached transfers of 94.7 MiB each would be about 9.25 GiB. Confirm the provider’s current allowances and monitor real traffic. No hosting choice guarantees unlimited free service.

### Update a project already linked to GitHub

```bat
git status
git remote -v
npm run build
npm test
git add public tools checks package.json vercel.json
git diff --cached --stat
git commit -m "Update Orun desktop gameplay and assets"
git push
```

Include other paths explicitly when you edit docs or tooling outside that list. Verify the deployment built the expected commit. Check the browser console, open settings, start a fight and refresh after a shrine save. Keep the prior working commit available. If a release fails, use the provider’s previous successful deployment or revert the faulty commit through your normal version-control workflow. Never force-push just to resolve an existing remote mismatch.

[Back to contents](#contents)

---

## 30 Performance, troubleshooting and release limits

For an integrated GPU, a practical starting point is **Medium**. If combat stutters, try **Low**, shadows Off and 55–65% scale. Check the FPS display in a village and an ambush. Restore FXAA first if edges distract you. Add shadows and bloom separately so you can identify the expensive setting. For motion comfort, reduce shake and disable chromatic aberration. Widen the timing window if frames are uneven.

| Observed number | How to read it |
| --- | --- |
| 16.7 ms per frame | Approximately 60 FPS. |
| 20.0 ms per frame | Approximately 50 FPS. |
| 33.3 ms per frame | Approximately 30 FPS. |
| 50.0 ms per frame | Approximately 20 FPS. |
| Average looks fine but attacks stutter | Inspect frame spikes, asset upload, tile construction, shadow resolution and background apps. A rolling average can hide an individual slow frame. |

| Problem | Likely cause | Action to take |
| --- | --- | --- |
| npm cannot locate package.json | Wrong project directory or still inside ZIP. | Extract fully. Open the folder where `dir package.json` succeeds. |
| node or npm unrecognized | Node missing or terminal has an old PATH. | Install Node 24 and reopen the editor. Run `where node` and `node --version`. |
| Port already in use | Existing server instance. | Stop the old terminal or run `npm start -- 5174`. Check the associated save origin. |
| Blank page or stalled loading | Opened via file URL, missing assets or a browser error. | Run the HTTP server, use its printed address, inspect Network and Console, and validate the unmodified package. |
| WebGL 2 unavailable | Browser graphics acceleration or graphics driver issue. | Enable acceleration, restart the browser and check that WebGL 2 is available. Compare another supported browser. |
| Camera will not rotate | Pointer capture lost, menu open or lock flick mode active. | Resume, click the scene, then use F to release a target for free look. |
| Reload seems to erase progress | Different origin, private mode or denied site storage. | Return to the exact same profile and URL. Check for Storage unavailable before beginning another journey. |
| Windstep refuses to start | Combat, defeat, trial, an active menu or an obstructed final approach. | Clear nearby threats, close menus, confirm the pin, walk clear of the obstacle and press T. |
| I cannot fast travel | The shrine is unlit or combat is active. | Visit it safely first, finish the fight and click its diamond. |
| G talks instead of resting | Higher-priority target nearby. | Move closer to the shrine center and farther from the contact. |
| G does not open a chest | Too far away, already collected or still engaged. | Check the prompt inside 2.87 m and finish the nearby ambush or hunt. |
| RMB attacks when I meant to guard | A recent landed light or Shift opened the breaker route. | Wait for the weave interval to expire, or time a defensive tap just before the attack. |
| Guard fails against blue or red | Held shield only blocks normal gold. | Perfect-deflect blue. Dodge red. Check timing and attack recovery. |
| Surge happens instead of an execution | The target was beyond 3.86 m or already recovered. | Move in during the 2.85 s break and press MMB or L. |
| Cannot use E | The selected foe is too far away, obstructed or the art is cooling down. | Switch targets, shorten distance or wait eight seconds after a successful cast. |
| My upgrade is missing | Different equipped slot or a different origin. | Compare the selected card and stored level. Each weapon has its own upgrades. |
| Silent game | No user gesture, muted tab, zero master or channel level, or audio request failure. | Click into play, check the tab, verify all sliders and inspect both OGG responses. |
| Model shows false colors in a viewer | Built-in vertex data encodes material information. | Inspect it inside the game using the native robe shader. |
| Replacement remains the old fighter | Missing skinned mesh, hand, path or required file. | Check right-hand naming, the actual GLB, network response and character profile. |
| Local works, hosted fails | Path case, omitted files, wrong project output or an HTML response for binary data. | Deploy public as the site root. Check exact filenames and the length of orun.dat. |
| Build passes but new art looks wrong | A file can be readable while orientation, material or animation timing is wrong. | Test the model in motion and check the contact frames and grip axes. |
| Game advances slowly during an extreme stall | Simulation caps an outer step at 78 ms. | Reduce the most expensive settings and identify spikes before changing combat numbers. |

### Scope boundaries worth keeping in the project notes

The playable 0.5 release is a desktop browser action RPG. It has an original story, a very large sampled landscape, reused modular scenery, a shared skeleton library, four combat archetypes, authored story text, and a single local save. The enemy rig count and the number of named encounters are deliberately different. Character concepts have more detail than the runtime costumes. Several bosses reuse attacks and the same phase rule. The release contains no filmed cutscenes, fully simulated cloth, real-time reflection tracing, server-backed account system, mobile touch layer or online cooperative mode.

Verification establishes what happened in the recorded sessions. It does not establish perfect animation on arbitrary custom rigs, zero bugs on every browser, a guaranteed desktop frame rate, completion of every side route by hand, final difficulty balance or a successful live deployment. Use the manual acceptance table when making a public build.

[Back to contents](#contents)

---

## 31 Credits and file inventory

### Attribution record

The following project credits are transcribed from `public/assets/notices/credits.txt`. Keep that file and all bundled notices with the game. The asset-specific notices are the reference for the individual components. The license of a dependency does not establish a single license for the complete original project.

> ORUN / THE DEBT OF RAIN 0.5 DESKTOP WEB

> The story, interface, procedural architecture, valley, armor, weapons and gameplay were developed for this project. The References folder includes earlier character designs made with OpenAI image generation and captures of the earlier game models. Current characters use new fitted parts.

> Three.js r180 and included examples modules, MIT. See three.txt.

> Quaternius, CC0 1.0 Universal Base Characters, Universal Animation Library 1 and 2 Standard. The selected clips were retargeted to the base skeleton and reduced. The authored equipment is skinned onto that skeleton. The optional Workshop contains the original base and animation GLBs as well as the adapted generator. Meshoptimizer and ozz-animation are used for offline processing. See meshoptimizer.txt and ozz-animation.txt.

> Poly Haven, CC0 1.0 Game-ready derivatives of tree_small_02, island_tree_01, rock_face_01, shrub_03, fern_02, rock_07, stone_fire_pit, horse_statue_01 and dead_tree_trunk. The ground and material library uses mossy_cobblestone, mossy_stone_wall, forest_ground_04, medieval_wood, brown_leather and aerial_rocks_02. The sky is qwantani_dusk_2_puresky. Some meshes were reduced offline. Material channels are supplemented at runtime.

> Cormorant Garamond, Barlow Condensed and DM Mono use the SIL Open Font License 1.1. See cormorant.txt, barlow-condensed.txt and dm-mono.txt.

> Tide and storm ambience were produced with OpenAI Sound for earlier versions of the project. Combat and interface effects use Web Audio.

### What belongs in each directory

| Folder | Files | Bytes | Purpose |
| --- | --- | --- | --- |
| Root | 9 | 24,041 | Launch scripts, package and hosting config, Git rules, primary docs. |
| Preview | 2 | 641,055 | Two screenshots captured from the canvas. |
| References | 37 | 29,657,308 | Modeling guide and earlier four-view character references. |
| Story | 2 | 28,428 | Narrative treatment and older world atlas. |
| Workshop | 10 | 16,564,243 | Optional offline costume and terrain pipeline, source GLBs and optimization helpers. |
| checks | 3 | 14,669 | Road simulation, Chromium driver and browser assertions. |
| public | 118 | 99,252,783 | Everything served at the website root. |
| tools | 2 | 7,152 | Local static server and validator. |

### Complete release manifest

All 183 paths are relative to `OrunDesktop/`. The hashes below are SHA-256 of each uncompressed file, so extracting the same ZIP to another folder does not change them. Saving a text file with different line endings can change a checksum. Public release files, offline sources, art and documentation are listed separately for easier inspection. To verify one file in Windows CMD, use the command below with the chosen path.

```bat
certutil -hashfile "public\assets\world\orun.dat" SHA256
```

#### Root · 9 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `.gitattributes` | 153 | `aa394c72731f20eac2508ccb663027ccb317ac707f559610d415a6d2e84dc209` |
| `.gitignore` | 87 | `c2d60d48983c769b00a4c499a063fe4644cc8ca345887d3c687dce8c8ce39458` |
| `ASSETS.md` | 7,198 | `d6b0227d16fb0673f67abeeb8efda59f0a8107af72df03ecbab3a397663fca8e` |
| `CHECKS.md` | 2,771 | `99c851cf527ca1429b7acd7f1e984cceca20678b0efe055650d8a701e0a824bb` |
| `PUBLISH.md` | 4,652 | `017407f130d8510938102a15a6f0ed255d1eafd41b8ece7341fea7a2c98b1f09` |
| `PlayWeb.cmd` | 204 | `1488e7ce5c8582900088654a51929ab632543d9aa469af816c197be0cc4dd0f3` |
| `README.md` | 8,537 | `c2b43b157e835c79364bc7c536afcd97a42696c49bbfbe6fe0c5efef2f8e94b7` |
| `package.json` | 355 | `a8627d98121eaebcbf6aa88dfcac90b15ff6b555583535f068bb6b4c5761492a` |
| `vercel.json` | 84 | `757d674e5bb42a726409a80efb34f93eb93468417bf571e35ef702c8989d9b3b` |

#### Preview · 2 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `Preview/Loom-Village.jpg` | 328,501 | `aa02b3c855c4dac6d60110eea1aba4dfcca023f832eae280fe3f7e8c7c553b16` |
| `Preview/Storm-Eater.jpg` | 312,554 | `baaea4d8473e1eeea447cdd1d184e140eccd277afccd3524864e2af67603ec64` |

#### References · 37 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `References/Briar-Ox/Briar-Ox-Back.png` | 122,193 | `c220a2e43a0e592b8726267d0b7497f02d6e4a17dcf9f25b4a55d5fbc6741aeb` |
| `References/Briar-Ox/Briar-Ox-Front.png` | 135,712 | `08f40c5e7eda41f5c4a095da1e843b6d4f24c9dc2feb3b437c6ddab328888bcf` |
| `References/Briar-Ox/Briar-Ox-Left.png` | 104,651 | `258d37434bae187507da1f13c1841c6a3194917591de9839caf59596bc6693e9` |
| `References/Briar-Ox/Briar-Ox-Right.png` | 99,323 | `33023d0448d1e22e24757c1e0cda5c18db88f242a3575235c423b08d31ce7473` |
| `References/Ila/Ila-Back.png` | 1,741,386 | `65de30f572953a99999b18e2a4988089a740e909be8a564ccef9b469a0162c04` |
| `References/Ila/Ila-Front.png` | 1,777,254 | `aaf78167840759ac5d28612b203680afde6480dd4b0208bde22b1259fcfd5dea` |
| `References/Ila/Ila-Left.png` | 1,403,837 | `56bfec2244e2988c2cfd6b9ed2efad882f3d48e21b24f9329cd9633a8dcbd950` |
| `References/Ila/Ila-Right.png` | 1,359,875 | `7137baf495736edd2b817b1fbda9e2e52947cf353465b257809cc9dc545e0ca8` |
| `References/Kesara/Kesara-Back.png` | 1,679,909 | `b2124a18d7591ee630d8b58f4917c9c6e9e53f2117e5fa31f0bd6324e26fa69f` |
| `References/Kesara/Kesara-Front.png` | 1,741,035 | `c9fc0f8c13e2742ca8b4fd2c4cad6954c319fe785975047c3699e4dd0196cc9f` |
| `References/Kesara/Kesara-Left.png` | 1,572,394 | `394ca8beb8238a323f0f12f42bd93776845305db9a8812aeefab6415b4f4551e` |
| `References/Kesara/Kesara-Right.png` | 1,465,581 | `bc494b846befbd9b05986d0cc1fe04831f5f31f3a9dbbfed8be8dd9c735a5b0c` |
| `References/Modeling-Guide.md` | 4,206 | `3fe11f3698930a593cedfd54ed9769105500756d97fa84d49bd3dfc6c09db2dc` |
| `References/Nila/Nila-Back.png` | 127,470 | `a5714930573ea4be0eb72876eb56f5e15494873bbe07a39b51d6f280857e8871` |
| `References/Nila/Nila-Front.png` | 133,815 | `c2b0be628fb2583b24d8e8e66ddb60c9fa864c83b1521c73578009bb357e52ca` |
| `References/Nila/Nila-Left.png` | 119,833 | `47034110d8592e3d41b14e3dca4c6b9c7ae351b6fba264dc2620832e03f7914d` |
| `References/Nila/Nila-Right.png` | 113,744 | `11bfe623468a2a8f71c274d542d94ad1cb9746637578ddbeb42cc3641852b9b1` |
| `References/Rahu/Rahu-Back.png` | 119,085 | `9d6b37bb54d9085886b63f36c6de4836bb89aa730a24c480c002b109ff241c53` |
| `References/Rahu/Rahu-Front.png` | 130,608 | `65cf9825b21bcfb31dd1c060b0026ac63cfe8b4887358d26168fecd24ba579ed` |
| `References/Rahu/Rahu-Left.png` | 101,014 | `191cbdb6f26b9d5a6d2712d923e1a697ff4e3de2d68ae7e14d9e977d489129aa` |
| `References/Rahu/Rahu-Right.png` | 95,821 | `9b80cf596a54a86aa5d39e0fd12a3c05f0901f3d2c8360a7e6cec2754641d0e3` |
| `References/Sova/Sova-Back.png` | 2,147,661 | `ac2237e6e9060e8efc902921e0a83e7a74894750b4be7bb2c43be68c8524e9ed` |
| `References/Sova/Sova-Front.png` | 1,903,904 | `69c37b694d1f51a15eaf4ca072d80fab7167d5a06589a4f1184a82c2c2fe69c6` |
| `References/Sova/Sova-Left.png` | 1,528,545 | `5eaeaefdbaee23ef3bdb810840c50160e98bca88821f7a2605f141f2de5f7e92` |
| `References/Sova/Sova-Right.png` | 1,468,352 | `ef666bf98f315f11d7624e1b9f99ccdd30cc77a6e88a2b9094b5cc148b58ce28` |
| `References/Storm-Eater/Storm-Eater-Back.png` | 136,725 | `7cfa00093b96832e232bae72182cc09465d8e7150b0a0aeaad4a33c1aa836a98` |
| `References/Storm-Eater/Storm-Eater-Front.png` | 148,841 | `74370af09b1239bb3e35124411417433ed3ccef56e5978a8b4bd9e402178ddf9` |
| `References/Storm-Eater/Storm-Eater-Left.png` | 114,153 | `17113b03d997f1cb668a4201a03f97bb77923c0aa1200be7a5a32d20d5187451` |
| `References/Storm-Eater/Storm-Eater-Right.png` | 101,708 | `2b6ce306b676ef06eaea525decb798787c5bb88eb1a4d33abf102d265ddf21b4` |
| `References/Tavi/Tavi-Back.png` | 113,896 | `693d8bf6bb08ca61b173cdd640a7a31e1c8483710a621968ace1f744290bcdd4` |
| `References/Tavi/Tavi-Front.png` | 120,422 | `af4cd8e0d980b0a727d30c2493f784ba11b3a9ec882d397168e1bce7e8e0e1b8` |
| `References/Tavi/Tavi-Left.png` | 107,017 | `fc4416f8b8e7172f98191558e00784450398e15c7e99dcae9a41e682050e8a98` |
| `References/Tavi/Tavi-Right.png` | 104,268 | `996e7632b4706da7b030edd91bb96731ab1c7f4afd3eddc71cebd746191a23b2` |
| `References/Vey/Vey-Back.png` | 2,006,896 | `df9609d8fad29a9b059a6f9964f255c02f77c2143842dafd2b21eef208bddb8f` |
| `References/Vey/Vey-Front.png` | 2,063,664 | `eb8d43b2665cb45dce7727cdcb4fcb8c511355ffca495f984c0d65e426e369d0` |
| `References/Vey/Vey-Left.png` | 1,594,249 | `e15d037a8e47bb9ca929788bf453cf5fc85f20a14bc92212992351554f27018f` |
| `References/Vey/Vey-Right.png` | 1,848,261 | `465c991b9c6021b46327617f309b32d6fc61e465698d2c99b8739bbe8c9649ef` |

#### Story · 2 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `Story/Atlas.md` | 20,296 | `76a313702ac35d33b9f26a8a529b2524912cb859a18de0088cb18b07d97fb3b3` |
| `Story/The-Debt-of-Rain.md` | 8,132 | `a7173f59ce1a2aeb903a777350a2d87359f93274b72fbc2f7a082101b5b84ab7` |

#### Workshop · 10 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `Workshop/decimate.h` | 6,022 | `a42b83bc204b038ed189323e8de59fb0a972587fbef677d8f0742257864c3cae` |
| `Workshop/deps/base.glb` | 741,320 | `d6f3b64cab629f6ddca9ba063811aeffd3663a8a4e49ade47cd9505dc2bbd70f` |
| `Workshop/deps/extra.glb` | 8,091,444 | `8cee20ab1bc55130092447e810e26df22dd2803eccc54f52137a7d54d7ab88a8` |
| `Workshop/deps/meshoptimizer.h` | 70,515 | `686f218fd689f25a8ea7c034382da457dea656c9abf01e165c231a0203d072bc` |
| `Workshop/deps/motion.glb` | 7,618,436 | `69591853d817488edaa8fd9bf8fc1d821eaeaf789f8627b3cd23b41c4ed67997` |
| `Workshop/deps/vcacheoptimizer.cpp` | 14,171 | `618429ef4db8ab9b16fde4e73dcf425d89452acbf103085478bc8b1761fa6689` |
| `Workshop/province.py` | 6,715 | `13c607a08f69f3cb0931d0a42b370cfbb0075a447cfcdf338f2dcb9c943197e1` |
| `Workshop/rebuild.sh` | 246 | `ae757ff271885d4ebba7e958d97b443f83267791f952fd7c3fddd1a07d1cf8c2` |
| `Workshop/track.cpp` | 1,342 | `a8faeafea477ad420834b8f95d3e223aebc85c7f5dcd9fbec024a915a56ed6a3` |
| `Workshop/wardrobe.py` | 14,032 | `9417825d8225edec6cf0b697b41efe3bb21f37ecc78bba3eec27c7358b229513` |

#### checks · 3 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `checks/browser.mjs` | 1,881 | `fa54f34b58b4a91788e7d05e379bc15a7d4321de8ad7d92656bbd3da8c2de5c8` |
| `checks/play.mjs` | 10,420 | `fb610322661474a85fba294e36185f1c7f7983f93a829ad749541b7b8ef62bc9` |
| `checks/route.mjs` | 2,368 | `8bc04041b5249e468fd7e42fea26e5660a8e412d278640aeb433cf3a7e8ac3ca` |

#### public/assets/audio · 2 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `public/assets/audio/storm.ogg` | 289,360 | `75f03f12e98fea3e38fdde89219aa74597826220137a0f2748d4331a1a431a9f` |
| `public/assets/audio/tide.ogg` | 1,203,059 | `b9bdff9b6c9c0bdcc021b12846075e4d48776e71fa33ff6794c12fed4a6e1e63` |

#### public/assets/fonts · 3 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `public/assets/fonts/BarlowCondensed_700Bold.ttf` | 104,316 | `53550669f93c07de6221e051905462f862066459eb50148268b5628104a58a30` |
| `public/assets/fonts/CormorantGaramond_700Bold.ttf` | 665,952 | `8a41a6f966a0d60daa5065609150ad666347c789432369bb3d7951020a022131` |
| `public/assets/fonts/DMMono_400Regular.ttf` | 48,852 | `f98ada968dc3b6b2c08d3f5caaf266977df0bfe0929372b93df5a06cf2ace450` |

#### public/assets · 1 file

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `public/assets/manifest.json` | 2,300 | `221a5067028db9b253cb612727c6abf227c21931dba6d3e8fecace2e2812c43c` |

#### public/assets/models · fighters · 8 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `public/assets/models/Kesara.glb` | 7,390,768 | `cb71968495d770a856ac73d2a7bed0dfad0b79e0e25522b0423179b0588906d3` |
| `public/assets/models/Nila.glb` | 4,253,368 | `c9175babb519496c78b5f0e90e40e4e0b69d819b8b0d744d694f59a4179f9bc4` |
| `public/assets/models/Rahu.glb` | 4,548,764 | `113e3e97c7b488f2765fb09d669df34b8bc308a938c804a0c91176fa0121a13e` |
| `public/assets/models/Sova.glb` | 4,116,280 | `e49e832f890b0eaf50fe47d7b2a6a966465d836da48affc1d6525d87dfd93281` |
| `public/assets/models/Storm.glb` | 4,849,048 | `75a45e54b8d7a10a8c149a400bb15ad97765865d98659f5c0a38613ab74b5b54` |
| `public/assets/models/Tavi.glb` | 3,997,960 | `976fa06669a3c18c5ba9b7aa373dd7512c3ed839766accf5451b0ee2592c65c6` |
| `public/assets/models/Thorn.glb` | 4,669,528 | `a48483af920e29bf34ca20e9e0d007b37ef672f0aa2bbcf2e0406a11a6f56389` |
| `public/assets/models/Vey.glb` | 4,086,904 | `4c2c8485c8172b8a131b264039f056737366d37b16b5c78ec5980374da899f5a` |

#### public/assets/models · prop kits · 57 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `public/assets/models/dead_tree_trunk/dead_tree_trunk.bin` | 49,220 | `dca1d2e24be88ab607663afb944d8ac2f33c3ffc40b7836ba8f3ded9a19233e9` |
| `public/assets/models/dead_tree_trunk/dead_tree_trunk.gltf` | 2,474 | `772fbf93c96bb9ce14b69afbe168cf1c4964487c33d1e3d5f5aa2683a10662a4` |
| `public/assets/models/dead_tree_trunk/textures/dead_tree_trunk_arm_1k.jpg` | 724,384 | `0e0f7d64ac4ee3a7e7861a48f4bbd1ec2c026facd8f48b756f6b5d4557af3fd3` |
| `public/assets/models/dead_tree_trunk/textures/dead_tree_trunk_diff_1k.jpg` | 713,480 | `bc31d7d23db90d90cfb568c583914eeec11b29716b79096818b706a9e3e0216c` |
| `public/assets/models/dead_tree_trunk/textures/dead_tree_trunk_nor_gl_1k.jpg` | 1,053,075 | `b7c393204c93f0c67535ff3b5d723b26598f9dbb2b5110b74249ab88189f026f` |
| `public/assets/models/fern_02/fern_02.bin` | 176,176 | `fe1abb762bcbbc7ad9e86925c8080437a62add257d9280e9142fdc85c226e64c` |
| `public/assets/models/fern_02/fern_02.gltf` | 6,899 | `33974295ee19670af4877705fc7d91f33f42d6302f0d44a625e072271223031f` |
| `public/assets/models/fern_02/textures/fern_02_arm_1k.jpg` | 280,359 | `ebfb5d76ce9cbdaec20bcd22dce9b755f0b1b8650ef29ca13555e3e6961025d7` |
| `public/assets/models/fern_02/textures/fern_02_diff_1k.jpg` | 315,705 | `a828a6e7b4c01c826911e2eac4b3afc7457dab7b3b392a31c681ed88b7d50029` |
| `public/assets/models/fern_02/textures/fern_02_nor_gl_1k.jpg` | 367,222 | `45bce132c6e96a0864bc89ab5da51361ab3f4afa83a6669ae499ab5ca811f621` |
| `public/assets/models/horse_statue_01/horse_statue_01.bin` | 104,816 | `ea36e42f77a34b2e52d934cdef89f6ca05f17896ef249915f48e16ad0f45e00e` |
| `public/assets/models/horse_statue_01/horse_statue_01.gltf` | 3,954 | `c6204e235a70a60878a9a597fe9b03a5a84ae8e7b28f96e1e0a0d3eb9c36841b` |
| `public/assets/models/horse_statue_01/textures/horse_statue_01_arm_1k.jpg` | 169,527 | `80703e3f6455374fde4ca83e8d813b09a83856068b538d2154f7d5caacb4109e` |
| `public/assets/models/horse_statue_01/textures/horse_statue_01_diff_1k.jpg` | 143,564 | `539eedfb40d73eaad8e719f928bf0af82622271bd58afd9f417e75fad4ebab82` |
| `public/assets/models/horse_statue_01/textures/horse_statue_01_nor_gl_1k.jpg` | 125,167 | `868a7226c7b2e1e09dd0f49a40e6ceb62a45fc644f50988d566af5da34eb7a2f` |
| `public/assets/models/island_tree_01/island_tree_01.bin` | 228,180 | `3379d0dcb9b9ef4cd87a6c99d0152b7b9905c169232d58f153ceb3c48c9fdd35` |
| `public/assets/models/island_tree_01/island_tree_01.gltf` | 7,441 | `daf1e7c1bfc09d9add4622e52f0b32ab609cf047f86a20089f61cfe4d4bb688e` |
| `public/assets/models/island_tree_01/textures/island_tree_01_arm_1k.jpg` | 727,403 | `bf972dff0fbc71f146b4c02103fc3596477a49a9eff46b87b13c89b7b90d18ca` |
| `public/assets/models/island_tree_01/textures/island_tree_01_branches_arm_1k.jpg` | 484,806 | `9e3f82263247ce4f619692cea4c4f6fe9936ff465a86623481849062642c7d05` |
| `public/assets/models/island_tree_01/textures/island_tree_01_branches_diff_1k.jpg` | 528,304 | `bee5ec22196e9e31ad0c95a5a9b4636571cc0124d5bb27a92f1e307d289cc60d` |
| `public/assets/models/island_tree_01/textures/island_tree_01_branches_nor_gl_1k.jpg` | 819,101 | `2d67393ba76a0f49cf965fa0c99d8c16268e71e87b1203d35539bfdb971a514e` |
| `public/assets/models/island_tree_01/textures/island_tree_01_diff_1k.jpg` | 791,327 | `51bff9a3a6ed7d89ff4c73f01708b7267ed8d7a82b0cb12343741894f708218f` |
| `public/assets/models/island_tree_01/textures/island_tree_01_leaves_arm_1k.jpg` | 489,476 | `90da3a072dbcb052715b1313b9dbc69a4aa8a09a31a4b3868411a2bb51d72037` |
| `public/assets/models/island_tree_01/textures/island_tree_01_leaves_diff_1k.jpg` | 191,886 | `f56d762a1507754752abf164cc12acbc1e87ce87fa609ac44b98a1b0037c89d8` |
| `public/assets/models/island_tree_01/textures/island_tree_01_leaves_nor_gl_1k.jpg` | 379,443 | `07ba461c0c95da4e49a42981766bdb6191d4c3c4d815796c082266dcc3cecdb8` |
| `public/assets/models/island_tree_01/textures/island_tree_01_nor_gl_1k.jpg` | 1,207,134 | `ca22e428e1b1ebac47b2fc67ec355700c8779d6628d2fc6c3ebae9002988f63e` |
| `public/assets/models/rock_07/rock_07.bin` | 29,508 | `258632ffcfb7ff6a8bc0108fda5233508f4b790c55a53ff92ceafd40335b2b8d` |
| `public/assets/models/rock_07/rock_07.gltf` | 2,404 | `20848a6ddb99c3425820cf489bcdae81e47970136414d5cfe07ea06a9b830e87` |
| `public/assets/models/rock_07/textures/rock_07_arm_1k.jpg` | 309,735 | `1ed76e9a8542c76bdc6b7b018720ae1f52cd75d9f5ae719f613de3f5032cf4da` |
| `public/assets/models/rock_07/textures/rock_07_diff_1k.jpg` | 635,452 | `8ff1965aa1664cc4abcc0131c44ee2b97ab14d6e131d7a51429ff261eeb101c8` |
| `public/assets/models/rock_07/textures/rock_07_nor_gl_1k.jpg` | 766,986 | `57cb2210951aeb376164fce5f7c65f03e5599def04873b56cad0f173c275d78d` |
| `public/assets/models/rock_face_01/rock_face_01.bin` | 47,308 | `b1e2f8cf20630235d96c3f1e1d350f2058271f8f7c3255cf11fabf33703b464c` |
| `public/assets/models/rock_face_01/rock_face_01.gltf` | 2,458 | `96a6932f5e2cf07c2b2f13e6d198ce8245a389816c7c0c42c46b7c6fcc2e8055` |
| `public/assets/models/rock_face_01/textures/rock_face_01_arm_1k.jpg` | 693,610 | `59128c79d207a50a69a38002986135ade3b19642d26158cec141eca41578c9ca` |
| `public/assets/models/rock_face_01/textures/rock_face_01_diff_1k.jpg` | 853,749 | `41bd26ed2db1332b1ebb4b1326fd8af4d21f0f0eb57b8ea385033115c722cfdb` |
| `public/assets/models/rock_face_01/textures/rock_face_01_nor_gl_1k.jpg` | 1,023,400 | `9a9d85b9a01f4e24fc9ceec8baf96c019f552bca69591ff544c7a725e28b1d97` |
| `public/assets/models/shrub_03/shrub_03.bin` | 142,500 | `023aa233998435692a52b9e5e5ab8ee1c4850b2fefcd19028619bdfe2bf98b80` |
| `public/assets/models/shrub_03/shrub_03.gltf` | 6,466 | `b9cdfdf0b6161ead18f20f7231e28731f7943a6116e1513b2713492bc17afe06` |
| `public/assets/models/shrub_03/textures/shrub_03_arm_1k.jpg` | 396,238 | `3e2b16812a623037138eedace958210c5f3443a827bbe69663045bba5612f815` |
| `public/assets/models/shrub_03/textures/shrub_03_diff_1k.jpg` | 481,841 | `3cadc7aba46d3aabbd7d6d2b1d04aa32e2a7da0bc87c2d38ef3cb1ee42cb03ec` |
| `public/assets/models/shrub_03/textures/shrub_03_nor_gl_1k.jpg` | 504,734 | `ff856bacfce859b8a7555dd9a3b92fbd36b2e775d486be71df485afb4235d6c9` |
| `public/assets/models/stone_fire_pit/stone_fire_pit.bin` | 30,920 | `df47400875a5da7e4e090d64643c9b8926f7580b83c14077930fcd38dfd7c8d1` |
| `public/assets/models/stone_fire_pit/stone_fire_pit.gltf` | 2,463 | `414125d782c1e7496882829b2abf1463082c382480cb9cf7cd20f29d1ed0a3b9` |
| `public/assets/models/stone_fire_pit/textures/stone_fire_pit_arm_1k.jpg` | 681,441 | `9812f7511ccbddcb8340fd47a6fffcf3897820fad31004241639d6d2ea523e2c` |
| `public/assets/models/stone_fire_pit/textures/stone_fire_pit_diff_1k.jpg` | 785,670 | `3f2a2340a7dc7207d5b24deb7697c11c43bbd1963533b8f7c41644d32872d1ff` |
| `public/assets/models/stone_fire_pit/textures/stone_fire_pit_nor_gl_1k.jpg` | 969,822 | `6ba240fbdc1ab6dac4b06ac342e7fca9fa6064c7d4f98e75cfccad44214c533a` |
| `public/assets/models/tree_small_02/textures/tree_small_02_arm_1k.jpg` | 708,242 | `891c5a1bb124292984b01558e9f2b0302d27d2fa3ccf9dfc6c34f9ea4ca24e6c` |
| `public/assets/models/tree_small_02/textures/tree_small_02_branch_arm_1k.jpg` | 375,732 | `8968b46d76c67da09ebbf4eed04b8123c9e0ddf5b55d123968b35b32aa76d27a` |
| `public/assets/models/tree_small_02/textures/tree_small_02_branch_diff_1k.jpg` | 449,977 | `a71b768e330c0c6cca097e30314f6b4e842ef724a1370f6aab14b4434eec64cb` |
| `public/assets/models/tree_small_02/textures/tree_small_02_branch_nor_gl_1k.jpg` | 581,596 | `a2efae9e7fede259601188cd5cb7e561fc502bd87e04d862a9532b2d8e647a62` |
| `public/assets/models/tree_small_02/textures/tree_small_02_diff_1k.jpg` | 863,246 | `4e0093f407b3a1120a36de49a48ebe5a465a9a9b77e361c7a3e66866e115e404` |
| `public/assets/models/tree_small_02/textures/tree_small_02_leaves_arm_1k.jpg` | 633,698 | `71f81374daf5a8f3e6eb2c694264a1769fdb0bea508178e4105618eecea83c3e` |
| `public/assets/models/tree_small_02/textures/tree_small_02_leaves_diff_1k.jpg` | 340,003 | `261e7d7a5ac7d2e16ea8823ff8510be8f3f615999724232994039ad2885e5c36` |
| `public/assets/models/tree_small_02/textures/tree_small_02_leaves_nor_gl_1k.jpg` | 681,604 | `8c72e04fb23e16ae1df79c01385a638473d1dd4dede3d51e83d70153c129f09b` |
| `public/assets/models/tree_small_02/textures/tree_small_02_nor_gl_1k.jpg` | 1,228,646 | `9c83be074c950ea1b94c732c0c0291b53b9ba357f932d378bafe3ca3b4418871` |
| `public/assets/models/tree_small_02/tree_small_02.bin` | 238,724 | `1c6e718ae6b43aacb98df1e49e542bf0fe010d65993e839069af1702cb7cdcb9` |
| `public/assets/models/tree_small_02/tree_small_02.gltf` | 7,586 | `4fde5d2f30b22c7bee26e145812922fcc12813aaef2d3faf0c00d7275d952588` |

#### public/assets/notices · 7 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `public/assets/notices/barlow-condensed.txt` | 4,377 | `186d750eb496a4c17a76385f82be6aea2ac1cf2de074a811d63786cf374ea73f` |
| `public/assets/notices/cormorant.txt` | 4,387 | `60700d351cac4650c51f3f9db318d2a420f8b45052dba2715eb5fec41f0f6956` |
| `public/assets/notices/credits.txt` | 1,547 | `32b086be69e097897e43c057e59401df74137fad2d9adc07d7972d37ab94d282` |
| `public/assets/notices/dm-mono.txt` | 4,484 | `2bada5ea45c3c63b7f1ea1f88ce9672c9e4f0c42b2c3b7378949084fe55a3066` |
| `public/assets/notices/meshoptimizer.txt` | 1,079 | `e4a26033e3551fb2722888949fbb41e77aee628e8e8f04dcffeee301aa7e5634` |
| `public/assets/notices/ozz-animation.txt` | 1,183 | `3ddd93e9888fe70b9d61675ceb1c4278a579dc67171678f015de114efe815852` |
| `public/assets/notices/three.txt` | 1,081 | `bfe119ea4fd413f5f7ca3fcd63adb0c4a073ed39daa2fe7d3e6b769e21272601` |

#### public/assets/surfaces · 11 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `public/assets/surfaces/aerial_rocks_02_Diffuse.jpg` | 785,923 | `708373b2af7fd07ac8de1500556006aaf904c41a99985a849cacc78874f38eac` |
| `public/assets/surfaces/aerial_rocks_02_nor_gl.jpg` | 1,177,932 | `6df5263ba6c30e9343ee324d87078b926024d710b0b349025083600369df8d25` |
| `public/assets/surfaces/brown_leather.jpg` | 503,348 | `7e9e1d6566d1fd91d4ceb4966c4820361e85d53a7a828b6bab3b2a093a876cd1` |
| `public/assets/surfaces/forest_ground_04_Diffuse.jpg` | 1,113,899 | `50a4dda30875020c64385261aa7e00e2155b592302fa6794165f58fae73cbd2c` |
| `public/assets/surfaces/forest_ground_04_nor_gl.jpg` | 1,326,812 | `9c3a0200e02ce40edffbbf9f5f623ef08ea9b1b7812b556182ec978f88887151` |
| `public/assets/surfaces/medieval_wood.jpg` | 747,216 | `66a36635dc3f2db696dbb6939b1d4f86c0b666c898c1b55c6b5d6d9f1896b43e` |
| `public/assets/surfaces/mossy_cobblestone_Diffuse.jpg` | 1,089,617 | `105d6209ff99952ca316e814eebf06c1c3cb244da62184137a97e29aee74b7d7` |
| `public/assets/surfaces/mossy_cobblestone_nor_gl.jpg` | 980,112 | `32a128c921cf0311798ebb6c6a766db900a10419233c87cc52f8d226b2aa4cc0` |
| `public/assets/surfaces/mossy_stone_wall_Diffuse.jpg` | 939,649 | `7240e55cfc662ea403600fc7d5143f72983fbe8098d55fc6ccae75d21421dce4` |
| `public/assets/surfaces/mossy_stone_wall_nor_gl.jpg` | 1,282,621 | `e159e429269bc933743ee47051b4081261e6131e994242bf26e05ab0a0df4542` |
| `public/assets/surfaces/qwantani_dusk_2_puresky.hdr` | 4,612,798 | `440d1b5d29c79bea0985a13777642df6829e80399602a9d5f39bc20203ae6d1b` |

#### public/assets/world · 3 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `public/assets/world/legend.json` | 13,505 | `91780dfe0fdf2a26a0bbc791b217a9b61ff08692c3eb6937213853032d2632c6` |
| `public/assets/world/orun.dat` | 18,765,003 | `06a75f8916887f9418576e29a2d7800bca38893eb805bb37fbfaaea9277fb9f7` |
| `public/assets/world/routes.json` | 30,752 | `9cafbf0b2ab9f31caf330d19d40ed6547c2c4752e1f1283576d41e5e2cf6fd85` |

#### public · entry files · 3 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `public/emblem.svg` | 569 | `54f87b6a53960e2e015a23e440cd0cf847c120b9c2d880ab1535dcc7c8f7aba2` |
| `public/index.html` | 2,001 | `70cd78be6b3170f82ed57d57f36b1061775b6d92aaa53938ed8b7684bfad19d6` |
| `public/style.css` | 13,076 | `fc322061b8f4a506afb2dc6ce49346525c5feb35d1a07074d54942c36cefa81a` |

#### public/game · 16 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `public/game/actors.js` | 9,758 | `cacb725b76a01a377ccfcb7f403a8948297d95dc8b35decf828a68af1d4aef5a` |
| `public/game/arts.js` | 1,901 | `01d83e7363a559dcac99689a502d6b80f6c332f96d97460bff81656393a381b9` |
| `public/game/assets.js` | 9,936 | `13f124e353f01d929d52372cc5943e59978ef9bcf861a766b8f698a1aac66364` |
| `public/game/audio.js` | 2,913 | `76172b5dad0380951209220584cbaf5eeddccc0254da8c1506097398a61b7dad` |
| `public/game/combat.js` | 23,163 | `cbc73705b4c9f01ca8d58b9b3c5537f4ad787c1de1d0c8162a6d2bfc67748228` |
| `public/game/core.js` | 1,591 | `f5fe2d937f9e43c3d99128c3e73d18f67609561862031d0286639eddb13804da` |
| `public/game/effects.js` | 10,290 | `59b198d9513ebcc44dac39272847aa52bea9cea2ede623c31da21b56f7848116` |
| `public/game/geometry.js` | 7,265 | `faec586a4a05cf984cc126b8c96366f35831bca1a1ae617f00bef0d5757cee12` |
| `public/game/main.js` | 14,230 | `c86060321ca7b8ed238c46311d123b72885a101e0f1cec6f880698bceffad965` |
| `public/game/progression.js` | 5,930 | `f04a7e67ab6d3ee0e42ddfa59ff7dfdc8535d642d8235a79f1cd4b8b5cfe803e` |
| `public/game/renderer.js` | 6,458 | `8e682e829dc092675106cef2d3989276a33107400cb490b669da26307aad59f5` |
| `public/game/road.js` | 3,054 | `875b2f659b4338c4ab9934f27c53e6538c86d1ffcd7ec8c82ecbd3296e2a7a5e` |
| `public/game/settings.js` | 9,105 | `ab9029898b0417230db8313e9047e50bebc2581927b11d2a54c6d80b08b63657` |
| `public/game/ui.js` | 21,972 | `f9df4df4e931b2d566b3e435fd752bc76f98a0aabddb569c1d8adbc72089180e` |
| `public/game/weapon.js` | 3,865 | `159c9fb2501d14eacf93f4bec020ae8cbc5e27a59d90d7e86618f468e1d3558c` |
| `public/game/world.js` | 24,997 | `3427e3d21b015c9cadc3a5909c01eb8870d289b823c68d78a4be1a4ec8cbf3f9` |

#### public/vendor · 7 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `public/vendor/loaders/GLTFLoader.js` | 114,739 | `67ac5551fdafa6e349bd80c8f8e5e39c136d6b2fb1ad647db9abb21dc86f9e4a` |
| `public/vendor/loaders/HDRLoader.js` | 12,456 | `d7053cfc4019f520335ae07e0fe82b4ef5a66b6766e8b253d066616184995e89` |
| `public/vendor/shaders/FXAAShader.js` | 6,815 | `b8303d179f9d5d40a052483e8cfb49c29afb6e60396080e472a6950b51700dac` |
| `public/vendor/three.core.min.js` | 381,124 | `61ba0df005b05991361d040d8ff670e1aadfd0ce7aeebd1fdb0725957a8957de` |
| `public/vendor/three.module.min.js` | 338,908 | `e2b5ee6bccd38fd6d8a2428546b83c5f2426d84b152ef82be8055556e3b40eb6` |
| `public/vendor/utils/BufferGeometryUtils.js` | 35,539 | `fda7e946b8e0b5ab39b779206589e7a1079a22eb24efb89d7223e03fdfb1f751` |
| `public/vendor/utils/SkeletonUtils.js` | 11,062 | `0761b1e003917b215d25dd81439d854b36034b5a57ce84c2cfe3b02428d7b253` |

#### tools · 2 files

| Path | Bytes | SHA-256 |
| --- | --- | --- |
| `tools/build.mjs` | 4,175 | `496c48324a0cb045f8022243d5b189a0c3f394a873f60a9365bc6e79b82213cb` |
| `tools/serve.mjs` | 2,977 | `6926015b0371a14ccf9b70280a0bf348aae46118ba9a1abcce223e83efa9da12` |

[Back to contents](#contents)

---

## 32 Quick reference and glossary

| Term | Meaning in this build |
| --- | --- |
| Active window | The part of a strike that can damage a target and produce a weapon trail. |
| Amber / Shards / Seals | Crafting currencies. Save order is Shards, Amber, Seals. |
| Anchor | The saved world coordinate around which an encounter is placed. |
| Art | A cooldown ability on Q, E or R. |
| Beat | A per-target damage interval inside one attack. Twins divide a swing across beats. |
| Boon | A permanent gift for the current journey after seals four and eight. |
| Breaker | A heavy action that spends 14 guard and emphasizes enemy posture loss. |
| Counter | A short damage and posture bonus after a defensive success or Ghost-Step. |
| Essence | Resource used for a 55-point Phantom surge. |
| Finisher | An execution of a nearby broken opponent, with priority over a paid surge. |
| Ghost-Step | The afterimage displacement and brief attacker slowdown following a perfect response or E. |
| GLB / glTF | Binary or structured scene formats used for models and motion. |
| Guard break | Temporary enemy vulnerability after posture reaches zero. |
| Hit-stop | A short pause of combat actor time while effects and camera continue. |
| LMB / RMB / MMB | Left, right and middle mouse buttons. |
| Oath | Campaign-level difficulty chosen at the start. |
| Origin | The scheme, host and port defining an independent browser storage area. |
| PBR | Physically based rendering using surface maps and lighting. |
| Pin | A manually selected destination that overrides the normal tracker. |
| Recovery | The time after the damaging interval and before the action finishes. |
| Seal | Either a story milestone or an Ancient Seal material. Check the displayed counter. |
| Sha-Chi | Player guard reserve or enemy posture, depending on which bar is shown. |
| Surge | The equipped weapon’s radial special, activated by middle click or L. |
| Tell | Enemy warning period leading to a timed hit. |
| Tier | Weapon upgrade shown as 1–4 and stored as 0–3. |
| Windstep | Road-following movement outside combat on T. |

**Return to play.** Open the extracted `OrunDesktop` folder, run `npm start` in Command Prompt and visit the printed address. Continue at the last shrine. Use `N` to check remaining work, `M` to set a destination and `T` to follow the road.

*End of the Desktop Web 0.5.0 handbook.*
