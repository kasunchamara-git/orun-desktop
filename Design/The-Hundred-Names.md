# The Hundred Names · Orun desktop 0.13 playtest

**Status** · Local candidate. The goal is a first playthrough of at least 20 active hours. It has not been timed end to end. A game can have a very long road and still feel short if there is little to decide along the way.

## Start safely

Use the directory that contains this version of `package.json`. In Windows Command Prompt, with Node.js 22.15 or later, run

```bat
node --version
npm run playtest
```

Open [the playtest](http://127.0.0.1:5174/) in Chrome or Edge with WebGL2 enabled. The title should say **The Hundred Names · 0.13**. The web game uses the vendored engine. Playing it requires no package installation or installer. Stop the server with **Ctrl+C**.

Port 5174 gives the browser a separate local save from [the usual preview](http://127.0.0.1:5173/) started with `npm start`. If you have previously played on 5174, use a new browser profile or `npm start -- 5175` and visit that port. The browser profile, host and port identify a save. Returning to the same address in the same profile lets you continue. A new oath replaces the current journey at that address. Avoid private browsing for longer runs. No play data is sent anywhere.

**Continue** preserves the earlier story rules on pre-0.13 saves. To try the extended campaign, start a **new journey** at the isolated address. Choose **Keeper** for the intended difficulty.

## First fifteen minutes

1. Walk under the tree canopy at Heron Cut. The lantern row points to the bridge. The red strips mark the side path to the waterfall and the old manifest. Follow the main street into Loom Village.
2. Open **N** on the surface. Select a testimony in **The hundred names**. Press **T** to follow the route. Approach the centre on foot if an NPC, street gate or obstruction interrupts travel. Press **G** when the prompt reads **Enter**.
3. Inside Loom Village's watch courts, mark the brass key, fight the oathkeeper, then meet the first witness. **M** and **N** show the local route. Jade marks Kesara, gold marks the recommended path, red marks the destination and white indicates an unclaimed supply cache. Press **T** to follow the trail or move manually. The compass leads to the next doorway.
4. **G** advances a task. Pick up witnesses in person, then lead them across the next three passages. They stop when you fight. Wait for them at the objective and press **G** again. Complete a stage to checkpoint. Fallen guards stay defeated. If you leave during an escort, collect the witness again after resuming.
5. Use **V** at traces and **G** while the ink is visible. For a levy roll, equip Flaming Mane in the Arsenal, use its **Q** or **E** slot nearby, then collect the stamp. Interacting with a dry roll supplies a missing Spark. You can also select Lamp Oil from the court map when you reach a burn objective.
6. On chime puzzles, read the sequence before the first strike. On a water lock each turn moves its neighbour in the opposite direction. Get all three arrows facing north. Starting in chapter two, watch for a side path to a pair of jade lamps. Recover the physical evidence there. If you find it early the journal remembers it.
7. At the last court, choose who keeps the testimony. **M → Return to province** allows early withdrawal when safe. A finished case closes permanently. Outstanding cases in earlier chapters remain available in the journal.

## Campaign rules

Each chapter offers ten named districts. Recover any eight testimonies to confront its keeper. The full story needs 80 cases and ten story victories. Twenty cases can be left for later. The original surface, Rainworks, witness storyline, shrines, peaks, patrols, challenge sites and eight ending choices remain accessible. The old story-day system and the active play clock have separate purposes.

| Chapter | Investigation | What to look for |
| --- | --- | --- |
| A cloth of names | Trace the missing tailors | Red strips, long balconies and the first witness |
| Beneath the glaze | Recover the kiln workers’ voices | Speaking tile |
| The stolen pattern | Tell a person from a copy | Crooked spindle |
| A debt in copper | Check the weight of a quarry coin | False weight |
| What the river carried | Identify the people on the barges | Slate primer |
| An oath underwater | Find the source of voices in the pipes | Copper reed |
| A city without hands | Recover the prisoners’ names | Sentence plate |
| A second winter | Discover who locked away the food | Winter grain |
| Ash in the snow | Reconstruct a missing law | Kiln witness |
| The price of dawn | Rebuild a second sluice handle | Sluice tooth |

Each testimony grants a crossing pass and supplies. Patron choices accumulate and alter the closing text once a house has twelve accounts.

| Recipient | Persistent benefit |
| --- | --- |
| Healers | Each six testimonies add 1 Vitality per perfect deflect |
| Founders | Each two add 1% weapon posture damage |
| Boatfolk | Each three add 1 Essence on a ready weapon swap |
| Scribes | Each four add 2 maximum Sha-Chi |

**Combat** · **LMB** cuts, **RMB** guards or deflects, **B** breaks posture, **Space** dodges, **MMB** executes or surges. Switch with the wheel or **1–4**. **I** opens the Arsenal. **6** opens the Rain School. Read gold as guardable, blue as a deflection opportunity, red as a dodge and black as a drain best avoided with a dodge or timely swap.

Every district offers an optional combat writ. Check the map for progress and a captain's tell. A writ pays one shard, one amber, one seal and three dust once, even if you retreat. Finish it before recovering the last account. The suggested school is opt-in. Preparing one changes the weapon pair, tools, medicine order and available charms. It does not refill charges. Red Weft helps with recovery through bleeding and swaps, Split Stone with armoured enemies and Lamp Oil with fire. Bell Foundry trades precise attack timing for another Spark. The other schools reward a deflection or a sustained string of hits.

## Visual review

Try the same camera height and graphics preset when comparing runs. Inspect the approach to the bridge, reflections in the first open street, a cliff passage, lantern balance in the bell courts, the furnace grates, a water channel, the transfer to the Rainworks and a late snowy ridge. Try **High** wet surfaces for screen-space reflections. Lower the setting if your GPU is struggling. Screen-space reflections only have access to visible pixels and can disappear near the frame edge. Contact shading and light shafts vary with the quality setting. Check shadow edges and scenery changes while running as well as standing still.

The new surfaces use weathered lime, old roof tiles, ruin masonry and leaf litter. Nine local Poly Haven models provide roots, canopies, grass, shrubs, rock faces and deadwood. The [asset credits](../public/assets/notices/credits.txt) identify the CC0 sources. No assets from the reference game are included.

The court routes use deterministic layouts and a shared kit. There are 100 different stage orders, ten types of district, a short written account for each site and ten chapter stories. Similar walls, doors, foes and actions recur. A count of generated rooms or objectives should never be presented as a count of individually authored quests.

## Measuring pace

On the surface open **N → Journey time**. The chapter table separates noncombat travel, noncombat district time, combat time and deaths. Combat seconds are exclusive. Minutes are rounded down per column. Hidden tabs, menus, trial fights, transitions, death screens and most inactive time are excluded. The clock stops at the tenth seal. **Save journey times · CSV** exports the current chapter totals in seconds to the local browser. Save that report before starting another journey. An unattended character still in combat or travelling automatically can add time. No ending depends on this clock.

A planning example is 80 districts averaging 12 minutes each plus four hours on the surface and in story fights. That sums to 20 hours. It is a tuning hypothesis. The route check calculates distances between court centres. Human players can cut corners, bypass patrols, take shortcuts, or choose a different eight districts. They can also spend time exploring, failing and trying again. Neither the route check nor scripted combat measures actual completion time.

For a release decision, play from a clean save on Keeper, with ordinary controls and no debug advances. Record each seal time, falls, which districts were skipped, repeated sections and machine performance. Repeat with a fast route, skipping side content and using Windstep. Check the final total on each run and review the visuals on a desktop GPU. A run below the target is evidence that more meaningful playable content or balancing is needed. Never insert a mandatory wait, change the reported clock, or count time on a pause screen to reach a duration target.

## How it fits together

- `scenery.js`, `thresholds.js`, `galleries.js` and `vistas.js` dress approaches, wet courts, eroded passes, architectural openings and chapter landmarks. Streaming is limited to a five-by-five window of court cells. Scene changes remove retired instances and ground geometry.
- `assets.js`, `distance.js`, `geometry.js` and `world.js` share attributes between near and reduced-detail models. Seven small `.lod` sidecars contain little-endian 16-bit index counts and indices for each primitive in traversal order. The build checks index bounds against the model. If you replace a model, remove its `lod` and `near` properties or regenerate matching indices. A missing optional sidecar falls back to the full mesh.
- `inquest.js` chooses the district, seed, walkable apertures, patrols and objectives. `evidence.js` adds chapter-specific clues. `expedition.js` handles entry, checkpoint return, local encounters, escorts, puzzles and withdrawal. The separate map coordinate band keeps the existing terrain files intact.
- `depositions.js`, `ledger-ui.js`, `writs.js` and `playtime.js` cover narrative, rewards, the route map and timing. The existing `orun5/journey` save receives additive fields. The trial and old journeys keep their existing progression.
- Run `npm run build` and `npm test` for file, layout and progression checks. For the browser harness use a development copy with Chrome installed, then run `npm install --no-save --no-package-lock playwright-core` and `npm run test:browser`. The harness uses an isolated browser context. See [the verification log](../CHECKS.md) for scope.

## Reference notes

The [RPGamer Q&A](https://rpgamer.com/2026/10/phantom-blade-zero-preview-qa/) and [RPG Site interview](https://www.rpgsite.net/interview/19238-phantom-blade-zero-interview-a-discussion-with-soulframe-liang-on-creating-wuxia-action-genre) informed the emphasis on connected routes, environmental guidance and opportunities to revisit old paths. Sampled storyboard frames from the [gameplay reference](https://youtu.be/SwSsKM61Bi4) informed the silhouettes, rain, close foreground and views through consecutive thresholds. The review covered samples rather than every frame.

The [Inkbuilds guide](https://inkbuilds.com/builds/) and a saved copy of [Maxroll's beginner guide](https://maxroll.gg/phantom-blade-zero/getting-started/the-best-beginner-build-in-phantom-blade-zero) informed the contrast between survival, pressure and offensive timing. Exact guide statistics were not imported. Game8 returned no readable article. The designs, place names, progression and encounter rules in this version belong to Orun.
