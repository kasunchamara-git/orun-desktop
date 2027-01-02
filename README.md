# Orun · The Debt of Rain

**Desktop 0.13 · The Hundred Names · Local playtest** · Three.js r180 · WebGL 2 · Single player · Mouse and keyboard

**Start the new campaign** · Run `npm run playtest` from this checkout with Node.js 22.15 or newer. Visit [the separate playtest address](http://127.0.0.1:5174/), choose **Begin the journey** and take the **Keeper** oath. On the surface, open **N** to track a testimony. Enter the watch courts with **G** near the village centre. Inside, **M** shows a route and an optional combat challenge. **T** follows the trail outside combat.

[The Hundred Names field guide](Design/The-Hundred-Names.md) covers the ten investigations, combat schools, controls, save protection, asset changes and playtime checks.

**Playtime** · New journeys require eight of ten testimonies per chapter before each of ten keepers. The 20-hour duration is a design target pending timed human playthroughs. View active time with **N → Journey time** on the surface. Existing saves retain their original route.

*The following preview and earlier guides show the previous version of Heron Cut.*

![Heron Cut at the brook](Preview/Rain-Crossing.jpg)

[New skills and Windows setup](Design/Rain-School.md) · [Heron Cut field guide](Design/Heron-Cut.md) · [Start on Windows](#run-on-windows) · [Verification](CHECKS.md)

**Try the new skills** · Press **6** during a journey while safe. Learn **Unbroken thread** and **Catch the rain** with your two free points. Spend Remnant Dust to progress and reset at a lit bell to try another path. Existing journeys work. The separate trial keeps its original rules.

**Testing changes** · In Windows Command Prompt, open this project folder and run `npm start` to use the regular save address. Reload [the preview](http://127.0.0.1:5173/) after editing. When ready to package the game, run `npm run setup` to create `release\standard\Orun-Setup-0.13.0-x64.exe`. See the [installer guide](Design/Rain-School.md#windows-packaging) for HD, disk space and separate saves.

Start a journey on the slope above Loom Village. Cross the bridge toward the red lights, or turn left before the bridge and walk behind the waterfall. Press **G** by the desk to make a rubbing. The first mark leads to a woman waiting in Mulberry Wood.

**Keeping an existing run** · Choose **Continue** and open **N → The ninth passenger → Follow lead** on the surface. Press **T** to travel along roads. Fight or walk around obstructions, then press **T** again. Starting a new journey replaces the current run.

- **M** shows the eight district registers. Reach a bell to lift fog. A trip to a lit bell costs one crossing pass.
- **I** opens the Arsenal. Prepare a paired school out of combat or fit the keeper weapons you recover. Select **Free rotation** to cycle through all four weapon types.
- **N** tracks the eight witness marks and the decisions that unlock eight different endings. Finishing a seal costs four days. Each mark costs two. Death and combat contracts cost one each. Walking, resting and waiting cost nothing.

![Loom Village after crossing the brook](Preview/Heron-Market.jpg)

## Below the market

**The Rainworks** · [Play the Rainworks](Design/Rainworks.md) · [Environment study and construction plan](Design/Environment-Plan.md)

At the first shrine, walk to the glowing jade arrow on the left and press **G**. Below the market, open **M** to choose a lift or valve and **T** to follow the route. The lower world connects nine chambers to five surface locations. The surface adds working docks, eight wadeable streams, forests, farms, towers and merchant streets. **N** opens the journal and lets you pin any surface hoist.

![Starcap Grotto](Preview/Rainworks-Starcap.jpg)

## Earlier guides

[0.9 player guide](Design/Hands-of-Orun.md) · [Walkthrough study](Design/Walkthrough-Study.md) · [0.8 player and development handbook](Orun-Desktop-0.8-Handbook.md) · [Character views and weapon references](Art/Highroads/README.md) · [Test coverage](CHECKS.md)

## Hands of Orun

Find the key on the left at the first shrine. Press **G** to take it, open the double doors and cut Sen free. Walk him back to safety. **N** opens the journal with all five new stories. An existing campaign can travel back to the southern shrine from the map. Choosing a new journey replaces your run.

Try a perfect deflect followed by **A** or **D** and a left click to circle your opponent. Connect **P** → **O** → **left click** for a heel kick, vaulting cut and diving finish. The [0.9 guide](Design/Hands-of-Orun.md) covers the medicine quest, boat rescue, bell puzzle and choice at the palace.

## Highroads

Daylight now reaches the valleys. The 100 landmarks have individual plans that mix 20 types of architecture, local colors, trades and new street props. Each has an optional summit. Find Anji on the right at the opening road beyond Ila. Press **G** to mark the first climb. Hold **Left Shift** or **5** uphill while out of combat. The first ascent of each peak pays one shard and two dust. Varuk marks another route by the river crossing at X −88.

The full local install generates 100 distinct 4096 × 4096 pavement sets. Keep **13 GB free**. This adds **10.94 GiB** of albedo, normal, roughness and occlusion data. Most of the disk space is uncompressed procedural texture data. The repository carries the generator. The game streams the nearest set and uses ordinary cobblestones when no set is installed.

![Thunder Pine](Preview/Thunder-Pine.jpg)
![Sunless Furnace](Preview/Sunless-Furnace.jpg)

The bells brought rain to Orun for the first time in seven years. The village potter has forgotten how to make a cup. Your sister Ila has woven the lost skills into cloth. Travel north as Kesara, release the ten seals and choose what to give up to open the Crown Sluice.

## Meet the new cast

The game includes [12 fitted characters](ASSETS.md#cast-and-encounters) from the [3d-models collection](https://github.com/kasunchamara-git/3d-models). Start a journey and walk about 25 metres north from the opening shrine to find Ila’s echo on the left. Press **G** near her to read her message. The first hunt leads to the Hellforged Behemoth.

To inspect any character while playing, press **I** and select **Wardrobe → Role**. Drag **View angle** to rotate the model. Try **Run**, **Swing** or **Block**, and select a weapon or **Unarmed**. These previews leave your current save and equipment alone.

## Run on Windows

1. Use **Extract All** on the ZIP. In Antigravity choose **File → Open Folder**. Select the extracted **orun-desktop-main** folder that contains this README, package.json and PlayWeb.cmd.
2. Under **Terminal → New Terminal**, use the profile menu to choose **Command Prompt**. Use Node.js 24 or newer. Check the version in the folder you opened.

```bat
node --version
npm --version
```

If Node is missing, install the LTS release from [Node.js](https://nodejs.org/) or run this command. Close and reopen Antigravity after installation.

```bat
winget install --id OpenJS.NodeJS.LTS -e
```

3. For the full edition, run this in Command Prompt. Keep the terminal open while the workers finish.

```bat
npm run play:hd
```

To start again after installation, use `npm start`. To run the smaller edition without generating HD assets, use the following commands instead.

```bat
npm run build
npm start
```

4. Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/) in desktop Chrome or Edge with graphics acceleration enabled. Wait for the mountain road to load. Click **Begin the journey**, choose an oath, then **Take the road**. Keep the terminal running. **Ctrl+C** stops the server.

You can also double-click **PlayWeb.cmd** after installing Node. This starts the same server and opens the browser. No package installation, account, editor extensions or separate model downloads are needed to play. Local files use HTTP, so opening index.html directly will fail.

If port 5173 is busy, use a different port and open the printed address.

```bat
npm start -- 5174
```

## Your first fight

The glowing chest on the right, just beyond Tavi, contains enough Blackstone Shards and Sha-Chi Amber for the first upgrade. Stand beside it and press **G**. Press **I**, choose **Temper** under your weapon, then **Resume**. Once the street is open and Sen is safe, press **T** to follow the road. Windstep stops as the first assassin engages. If your pointer stays visible after resuming, click the scene once.

Watch the shrinking ring and the instruction above the enemy. A gold attack can be guarded. On blue, tap right click just before contact. On red, dodge at the last instant. Both perfect responses carry you behind your opponent and briefly slow them. A regular dodge also gives a short invulnerable interval. A perfect normal deflect hurts posture. When the enemy's gold bar empties, get close and middle-click before the guard recovers.

![The Storm Eater](Preview/Storm-Eater.jpg)

## Controls

| Action | Default |
| --- | --- |
| Move and look | W A S D, mouse |
| Swift chain | Left click or J, up to four attacks |
| Deflect and guard | Right click or K. Tap to deflect, hold to guard |
| Breaker chain | B or right click in recovery after a landed cut |
| Surge or finisher | Middle click or L |
| Weapon | Wheel, 1–4 or bracket keys |
| Dodge | Space with a direction. Space alone backsteps |
| Lock and release | F |
| Change target | Tab or a horizontal mouse flick when locked among several targets |
| Sprint outside combat | Hold left Shift |
| Climb | Hold left Shift or 5 while moving up a steep slope |
| Slide | Hold left Shift and tap C outside combat |
| Leap / diving strike | O or Mouse 4, then Swift before landing |
| Heel kick | P or Mouse 5, costs 9 Sha-Chi |
| Stealth / Mind’s Eye | C / V |
| Phantom Edges | Q and E, R cycles pairs. Equip individual tools in Arsenal |
| Rain-Dew / Warm Lotus | Z / X. Swap medicines in Arsenal |
| Crimson Crescent | U, five-second cooldown |
| Shadow Strike | H, eight-second cooldown, requires a visible nearby target |
| Thunderfire infusion | Y, seven seconds of added damage, thirteen-second cooldown |
| Talk, open chest or rest | G |
| Road travel | T, tap again or steer to cancel |
| Journal, map, Arsenal or Skills | N, M, I or 6 |
| Pause and settings | Esc. Escape also releases browser capture |

Left clicks build Essence without spending Sha-Chi. Guard drains Sha-Chi. A regular Breaker costs 14. Sluice reversal is free during the counter window. Switching refills Sha-Chi every 4.5 seconds, or 3 seconds with Quick exchange. Switch during Swift for a connecting strike. A surge costs 55 Essence. A finisher takes priority and is free. The standard timing window is 150 ms. Master uses 92 ms and Forgiving uses 210 ms. Change timing under **Combat & Camera**. The selected story difficulty is separate.

| Weapon | Strength | Surge |
| --- | --- | --- |
| 1 · Sanguine Katana | Precision counters | Blood moon restores vitality |
| 2 · Twin Shadow Blades | Paired contacts, rapid Essence gain | Five shadows lands successive strikes |
| 3 · Moon Odachi | Wide, heavy posture damage | Mountain cleaver sweeps a wide area |
| 4 · Spirit Spear | Reach, spinning fourth strike and breaker | Dragon wheel controls a crowd |

## Timing and recovery

Gold can be guarded. Tap Deflect just before blue hits or perfectly dodge red for a Ghost-Step. Black smoke drains all Sha-Chi through guard and parry. Dodge or switch before impact. Your blade glints for 220 ms after a second or third Swift hit or Breaker. Tap Swift or Deflect during the glint to cash it in. Imminent parries have priority. Light attacks can be canceled with a dodge or parry. Heavy swings commit.

Approach a regular enemy from behind while undetected or shatter a guard, then use middle click or L. Repeat within 800 ms if a second target is nearby. Executions replenish Sha-Chi and give one of six Sparks. Rest at a bell to replenish both medicine slots and Sparks. A bell also restores vitality.

See the [0.9 changes](Design/Hands-of-Orun.md) and the [0.8 handbook](Orun-Desktop-0.8-Handbook.md) for combat values, controls and the summit directory. The 0.5 handbook is historical.

## The province

The 10 × 10 km map has 100 named places, 20 connected roads, 10 river crossings, 50 local patrols, 10 ordered story encounters, 30 shrine checkpoints and 20 lost memories. Each region along the story road has a hunt, a three-wave shrine or a duel, and three chests including a gated vault. Track the clue in the Journal, use V near it, then follow the scent. Use a Grapple, Bashpole or Flaming Mane as specified in the vault entry.

- Click a location on the map to pin it. Use **Clear pin** to return to the story target. Travel to a lit shrine outside combat by selecting its jade marker and **Travel · 1 pass**. Windstep follows the roads. Steer manually around obstacles on the last stretch to a remote pin.
- Approach a new shrine after clearing nearby enemies to set your checkpoint. You can rest again with G. A blue Memory Flower adds three maximum vitality. Discover field notes by visiting sites, then hover on the map.
- The Arsenal spends shards, amber, dust and seals on four tiers per weapon. Check the displayed cost before tempering. The fourth and eighth seals award a choice of permanent gifts for that journey.
- Eight endings across playthroughs, free roam and an endless trial are available at the end of the road. Starting a new journey replaces your campaign progress. Endings and the record remain.
- Progress, options and bindings are kept under the browser's local storage keys beginning with orun5/. Continue starts from a shrine. Use the same browser profile, host and port. Clearing site data may erase progress. The earlier Godot save format is separate.

## What is included

- **public** is the entire deployable game. Everything is served from the same origin in the supplied build.
- **Preview** includes game renders with and without the HUD. **Story** contains the atlas and expanded narrative. **References** contains individual character views from the design process.
- [ASSETS.md](ASSETS.md) explains model overrides, clip mapping, texture channels and optional generators. The earlier publishing guide applies to the small static edition only. Use the local Node server for HD. The [credits](public/assets/notices/credits.txt) identify the source assets.
- **tools** and **checks** contain the server, dependency validation and automated tests. **Workshop** contains optional offline model and terrain source tools.

## Performance and scope

The campaign uses a streamed terrain grid, repeated modular buildings and props, a limited light pool and 19 character roles. Twelve fitted meshes use the shared animation library, and the eight original rigs remain available for fallback. Robes, hands and large shoulder plates may intersect during fast moves. Story scenes use text and choice cards. Wet highlights use the environment map and local lighting. The game has no online account service. It runs in a desktop WebGL2 browser.

Start with Medium. On integrated graphics, try Low, turn shadows off, and reduce render scale and rain if necessary. Check **Graphics → FPS & frame time** in your own browser. The core public tree is about 189 MiB. The full edition is about 11.12 GiB. The first visit can take time on a slower link. The 3 × 3 terrain window streams as you travel. Core assets load first, followed by background rigs and props. Optional regional packs load separately. See [Desktop and asset packs](PACKS.md) for the Electron launch command, budget model, calibration workflow and limits.

## Run checks

```bat
npm run build
npm test
```

The first command checks file paths, case, module syntax, GLB headers, glTF dependencies, fonts, sounds, world counts and runtime data. The second exercises the road and collision systems over the main route without enemies. The static build is already in public.

The optional browser test needs installed desktop Chrome and Playwright Core. Use a recent Node release. The ordinary web preview runs without installing packages.

```bat
npm install --no-save --package-lock=false playwright-core
npm run test:browser
```

The browser harness uses a fresh Chromium profile, a loopback server and controlled simulation time. It exercises input, damage, parries, Ghost-Step, spells, menus, upgrades, mission rewards, saves, story transitions, the ending and the trial. It also checks a WebGL draw and listens for HTTP and browser errors. It advances story fights with scripted damage. A balance playthrough or a target hardware benchmark requires a separate play session.
