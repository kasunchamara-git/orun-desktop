# Hands of Orun · Desktop Web 0.9

Kesara used to collect the skills that kept these villages alive. On this road he has the chance to give a few back.

![The ward key and gate, seen from the shrine](../Preview/Locked-Street.jpg)

## Update and play

In a Command Prompt terminal opened in your existing Orun repository, stop the old server with Ctrl+C and run the following.

```cmd
git pull --ff-only origin main
npm run build
npm start
```

Open [the local game](http://127.0.0.1:5173/) in the same browser profile and reload with Ctrl+F5. Look for 0.9 on the title screen. The existing HD bank is unchanged. A fresh checkout can run the core game immediately. See [setup and optional HD installation](../README.md#run-on-windows).

Select **Continue** to keep a campaign. A new journey replaces it. Open **M** outside combat, select the lit shrine at the far south of the province and choose **Travel to shrine** to return to Loom Village. The new story flags default to untouched on a Highroads save.

## The first three minutes

1. Face the red double doors. The gleaming key is on a red bench to the left. Walk over with **WASD** and press **G**. The cache across the road is separate. It still pays for a first weapon upgrade.
2. Stand between the two rings. Use **G** to lift the bar. The doors swing inward. You can also inspect the lock before finding the key for a clue.
3. Walk through, turn slightly right and use **G** at the stocks. Turn around and walk back south through the doors with Sen. Stay within 13 m. He stops if you run away or draw enemies.
4. Stay near the village shrine until he reaches shelter. Talk to him and Tavi again. Verify that the first medicine slot gained a dose.
5. Use **T** to follow the road toward the first assassin. **N** opens the Ink Journal. Choose **Track story** to point the compass at a different job. **V** reveals nearby objects through the mist. Clearing the pin in the map returns navigation to the seals.

![Sen waits on the far side of the opening](../Preview/Sen.jpg)

## Five stories and their consequences

These stories are independent of seal order. Their pale map rings disappear upon completion. Each pays two Blackstone Shards, one Sha-Chi Amber, one Ancient Seal and three Remnant Dust, once. The gameplay perks apply in the campaign. Endless Trial keeps its own rules.

| Story | Where to look (X, Z in metres) | What changes |
| --- | --- | --- |
| The locked street | Loom Village, 0, 4631 | The street stays open and Sen lives by the shrine. First medicine capacity becomes four. |
| A breath of glass | Kiln road, −398.8, 1633 near the fourth story shrine | Talk to Mira. Collect two glowing patches in either order and return to brew the medicine. Both medicine slots now give an extra 12 Sha-Chi per use. |
| Two boats, one tide | Central covered bridge, −88, 0 | Turn one wheel and finish turning the opposite one within eight seconds. Either end can start. Released crews sail away. Iron Grapple at a clear bridge anchor costs zero Sparks, even when empty. Grappling an enemy still costs one. |
| A hand remembers | Drum Gates, −420, −1310 | Read the studs on the lintels. Strike III, I, II. A wrong note resets the phrase. Returning Reed stays available for 0.80 seconds instead of 0.56. |
| The last diversion | Crown Sluice, 112, −4651 | Inspect a wheel and press interact again within six seconds to commit. West delays the final boss’s geysers to 1.23 seconds from 0.75. East restores four vitality per perfect deflect. The decision lasts for this journey. |

![A cable wheel on the bridge](../Preview/Two-Boats.jpg)

![The three bells are marked visually as well as by pitch](../Preview/Remembered-Hands.jpg)

## Movement and combat

| Action | Default input | What to look for |
| --- | --- | --- |
| Returning Reed | Tap right mouse just before a gold or blue impact, then left mouse. A Ghost-Step also opens the follow-up. | Hold A or D as you press Swift to curve to that side. You can switch lock to another clear opponent within 4.4 m before committing. You can also hold your ground for another deflect. |
| Vaulting cut | Land a heel kick with P or Mouse 5, then press O or Mouse 4 while the opening lasts. | A moving overhead strike follows a surviving target. Press left mouse before landing to spend the descent on a second, radial hit. |
| Running leap | Outside combat, hold Shift while moving, tap C, then leap once the slide has started. | A longer jump follows your facing. Low vaultable cover can be cleared. The locked gate still stops you. |

The game uses the same bindings for these branches as the ordinary actions. The journal lists them under **Field school**. Enemy posture breaks can still be executed with middle mouse or L.

## What persists

The browser stores completed interactions with the campaign under `orun5/journey`. Sen returns to the rescue point if you leave the area before he makes it home. His bonds stay cut. The two herb pickups save independently. The bell phrase, cable countdown and unconfirmed wheel choice reset when the site unloads. A completed decision stays in the save. The closing scene reflects the village, river and palace outcomes.

## Implementation and limits

- [Passages](../public/game/passages.js) manages the five stories, local objectives, prompts, actor lifetimes and challenge state. [Mechanisms](../public/game/mechanisms.js) builds shared instanced parts with independent pivots. A gate leaf uses the same transform for rendering and collision.
- [Links](../public/game/links.js) handles optional movement branches, line-of-sight checks, contact windows and rewards. [Footwork](../public/game/footwork.js) adds lean, tucked legs and interaction poses over the existing clips.
- These scenes use the existing Varuk, Anji and Tavi rigs in additional roles. Sen follows a short authored route. The boat departure is scripted. Dialogue is text. There are no new recorded voices, mocap files or imported game assets.
- [Study notes](Walkthrough-Study.md) document what could be observed in the reference. The timing, dialogue, locations and rewards are Orun designs. [Verification](../CHECKS.md) covers tested behavior and known limits.
