# Rain School · Orun 0.12

[Start the game](../README.md#run-on-windows) · [Installer](#windows-packaging) · [Verification](../CHECKS.md)

## Try it in two minutes

Continue your campaign. Stop somewhere safe and press **6**. Choose **Unbroken thread** and **Catch the rain**. Both fit in the initial allowance, including on an old save. If you remapped the number keys, select **Skills** in the pause menu.

1. On the next patrol, hit an approaching enemy with Swift. Tap Deflect as the next gold or blue blow arrives. Watch your Sha-Chi rise and look for the Reed prompt.
2. During that opening, click left for the circling Reed cut. Spend two Dust on **Sluice reversal** when safe and repeat with **B**. The second route trades damage to health for greater pressure on the enemy's guard. Middle click or **L** to finish a broken target.
3. With **Chase the wake**, press **Tab** to change your lock to another visible enemy more than 3.5 m away. Press Swift during the Chase prompt. You can close on a second swordsman while the first is recovering. A gate or sharp drop can spoil the chase.
4. To change your training, stand by a lit surface bell outside combat, press **6**, then **Reset all**. The refund applies immediately. A reset leaves your weapons, quest rewards and charms alone.

![Skills panel during a campaign](../Preview/Rain-School.jpg)

## Techniques

Learn a column in order. The four rows cost **1, 2, 3 and 5** points. The first two points of the entire school come from tuition. Each additional point costs one Remnant Dust. All twelve cost 31 Dust after tuition. Earn Dust from combat, caches and summits. Resetting returns exactly the Dust paid and restores the initial allowance. The trial uses its own rules with these campaign techniques disabled.

| Tier | Thread · movement and switching | Return · defensive counters | Breath · medicine and tools |
| --- | --- | --- | --- |
| I | **Unbroken thread** keeps the Swift sequence if you guard after making contact. Swift can interrupt a roll from 200 ms, ending its immunity. | **Catch the rain** grants 12 Sha-Chi on a perfect dodge or parry, capped at maximum. | **Deep flask** adds a Rain-Dew dose at rest. With the loom rescue it holds five. |
| II | **Chase the wake** opens a 1.8 s pursuit after a kill or guard break. Swift can approach a visible opponent up to 9 m away. | **Sluice reversal** spends the Reed opening on a driving counter with 2.8 times weapon break, no Sha-Chi cost and a longer recovery. | **Second wind** lets either charged medicine release a hit stun. It preserves at least 220 ms of invulnerability. |
| III | **Quick exchange** shortens the swap refill cooldown from 4.5 to 3 seconds. | **Still the hand** interrupts gold wind-ups with Reed or Reversal. Story bosses keep their strings. | **Banked ember** gives a 1.6 s window for one free Phantom Edge after perfect defense. A missed grapple with no anchor leaves the window intact. |
| IV | **Shear iron** lets a connecting Switch-Strike remove armour before damage. | **Third bell** restores a Spark on each third rhythmic parry. It hits ordinary foes in sight within 4.2 m for 32 posture and interrupts gold wind-ups. Keep gaps below 1.25 s. | **Last drop** gives a missing Rain-Dew dose and four seconds of Lotus recovery per execution, up to 16 seconds. |

**Timing.** An incoming hit takes priority over the right-click offensive weave. Tap in the final timing window of a committed strike to queue a defense. Only the time left from the original press carries over. If the blow arrives before recovery ends, the commitment still matters. Gold permits ordinary guard, blue rewards a timed deflect, red requires evasion and black drains through guard. The ordinary perfect windows are 92, 150 or 210 ms under Combat & Camera.

**Example loadouts.** Use Thread with the twins and a heavy secondary weapon to follow a break with a shield-piercing swap. Return with a spear favors reach and posture. Breath with the katana and grapple suits a longer patrol where charges matter. A medicine swap moves its charges as well. Weapon tempering remains in the Arsenal.

## What changed on the road

![Heron Cut in the standard build](../Preview/Rain-Crossing.jpg)

Approach from the starting slope above Loom. At the split the red lanterns lead through a new two-storey gatehouse. Timber supports extend below the bridge. Look left across the pool for the opening behind the cascade. Follow the bank behind the water to reach the desk. The footpath, bridge, ferry crossings and underground access retain the existing route data.

The largest hand-placed changes are concentrated at **Heron Cut**. Elsewhere there are new roadside roots, loose stone, plant clusters and additional pine silhouettes. The new [Poly Haven scans and masks](../public/assets/notices/credits.txt) are local. Sun, sky, surface wetness, foliage movement, distant ridges and water shading are shared across the daylight world. Existing buildings are still modular. Terrain, rigs and the 100-site HD generator are preserved.

**Graphics → Wet reflections & ripples → High** enables a 576 × 324 reflected view near the brook and the main river on supported WebGL2 hardware. The view is reused between samples and refreshed after large camera changes. The pass is skipped outside its area and when the water is behind the camera. The eight tributaries use the moving water shader with a sky approximation. Choose Medium if crossings slow down. Use the FPS panel to compare the same viewpoint. Its call and triangle counts describe the main scene pass.

## Browser iteration

Use Command Prompt in the project root. For an existing clean Git clone, update with the first command. Omit it for a ZIP checkout.

```bat
git pull --ff-only origin main
npm start
```

Open [the local preview](http://127.0.0.1:5173/). Keep the terminal open and use **Ctrl+Shift+R** after source or art edits. Use **Ctrl+C** and restart for server edits. Keep using the same browser profile and address to continue the same journey. Node 24 is recommended. The browser build has no package install step.

## Windows packaging

Run these commands from the project root in a second Command Prompt when you want a Windows x64 test build.

```bat
npm test
npm run setup
explorer release\standard
```

The build checks the game and prepares **Orun-Setup-0.12.0-x64.exe** plus its SHA-256 file. It uses the built-in Windows curl and tar tools to fetch and extract pinned, checksum-verified [Electron](https://github.com/electron/electron/releases/tag/v45.8.3) and [NSIS](https://nsis.sourceforge.io/) archives on first use. Allow about 2 GB of working space. Run from a short local path if Windows reports a long filename. On Linux, install unzip, curl and NSIS 3.11 for cross-compilation.

Double-click the setup executable. It installs for the current user under `%LOCALAPPDATA%\Programs\Orun` and adds Desktop and Start shortcuts. Launch **Orun**. The player needs a graphics driver with WebGL2 support. The runtime is included and the default game runs offline. The installed build uses a separate Electron profile and local port 51731. Browser saves are independent. Close Orun before updating. Remove it from **Settings → Apps → Installed apps**. The uninstaller uses a file list and leaves the player profile intact.

The generated installer is unsigned. Keep this as a private testing build until an actual Windows install, launch, upgrade, offline play and uninstall have been checked. Review art distribution rights and signing before a public release. Setup includes local files under public, including custom assets. Use a clean checkout when preparing a build for someone else. Generated executables, working archives and HD data stay outside Git.

### Optional 4K paving

```bat
npm run install:hd
npm run setup:hd
explorer release\hd
```

If the bank already exists, skip the first command. The second checks the 100 generated files, stages the game and copies the bank into **Orun-Data** beside Setup. Keep that folder next to the HD executable when moving or running it. The large data stays separate from the NSIS executable. Allow around **36 GiB free** for generation, staging and installation on one drive. The HD bank contains 10.94 GiB of procedural paving maps. It changes courtyard ground detail. The standard installer excludes that bank. Other custom content counts toward a 1.4 GB core packaging limit.

## Research and design decisions

The following are general design influences. Orun uses its own techniques, animation system, damage values, progression and setting. Guide recommendations differ, so the timings above describe the tested Orun implementation.

| Reading | Application in Orun |
| --- | --- |
| [Skills guide](https://phantomblades.wiki/guides/skills-guide) and [Steam community guide](https://steamcommunity.com/sharedfiles/filedetails/?id=3833755169) | Give early access to changes in move behavior. Allow a full refund at bells and make medicine capacity, stagger recovery and combo retention distinct investments. |
| [Combat overview](https://phantombladezero.wiki.fextralife.com/Combat) and [OSLink](https://www.oslink.io/blog/guide/phantom-blade-zero-skill-tree-guide.html) | Put resource recovery on successful defensive play and separate mobility, counter and sustain paths. |
| [Xmodhub](https://www.xmodhub.com/info/guides/phantom-blade-zero-best-skills-skill-tree/) and [Maxroll](https://maxroll.gg/phantom-blade-zero/getting-started/the-best-beginner-build-in-phantom-blade-zero) | Expose time-limited follow-ups and make recovery possible while staying engaged. |
| [AllThings](https://allthings.how/phantom-blade-zero-best-builds/) and [build walkthrough](https://phantombladezerowalkthrough.com/best-builds/#build-balanced) | Let a fast weapon, a guard-breaking weapon and an Edge cover different threats. |
| IGN Essential Combat Tips | Access was blocked. No claims rely on this article. |
| Ghozt910 and ltybsmfin projects | The available descriptions concern game-specific mod tools. No third-party mod executable, game data or combat code was imported. |
