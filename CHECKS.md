# Desktop release verification

This build was exercised on Linux in Chromium with WebGL2 software rendering. The browser test harness inspected actual WebGL output, console messages and network responses. Hardware frame rate, controller support, mobile devices and external hosting were outside the test scope. Play with mouse and keyboard.

## What was verified

- The static site validation covered local paths, glTF sidecars, import resolution for the shipped modules, animation and scene data, and file name case.
- The main road simulation moved in half-metre steps with world collision enabled and no enemies. It visited each of the ten story targets and all ten main road shrines in sequence over approximately 10,052 metres. A second check computed routes to every landmark, shrine, quest and memory. The second check covers route calculation. Individual off-road approaches need a play session.
- A controlled Chromium session ran 133 assertions in checks/play.mjs. Combat and exploration tests exercise the live game code. Boss progress is accelerated with scripted damage. The test swaps several bone names on a copy of a built-in rig to exercise the humanoid mapping. Unrelated third-party rigs were not evaluated.
- An additional browser session clicked through the title, oath selection and prologue with browser mouse events. It checked cursor capture, Escape, resuming, wheel switching, right click, rebinding W to Z, marking the first hunt, persistence after reload and playback readiness of both audio streams.
- A separate manifest test supplied invalid image, HDR and custom model bytes. The engine generated four 512 × 512 maps, supplied a sky fallback and retained the original character. The same run accepted an alternative skinned GLB and an external animation slot.
- The optional wardrobe tool regenerated the eight original fallback GLBs. Their byte contents matched the game assets.
- The preview images come from the rendering canvas with the HTML overlay excluded. The Storm Eater scene uses a scripted chapter selection. The Kesara and Loom Village shots show the updated player model.

## Cast checks in 0.7

The build inspects joint counts, hand names, embedded images, Meshopt compression and matching attribute lengths for the fitted models. The route test checks the patrol, hunt and duel assignments. In Chromium, the Wardrobe test switches through all 12 installed roles, checks each source against its fallback, verifies 29 mapped actions and samples bone matrices during runs, blocks and attacks. A delayed-load test checks that Nyra retains both blades and the current strike time. A separate interaction test covers Ila’s echo. The offline cast pipeline was run a second time against the pinned input revision. All twelve generated GLBs matched the committed copies byte for byte.

## Repeat locally

Run the commands in README.md. The server launches in the foreground. Stop it before changing directories. Browser verification uses a separate local port and a temporary profile. It does not modify a normal player save.

## Remaining production work

The most visible limits are shared enemy skeletons, modular scenery, simplified collision footprints, reused attacks and occasional clipping around wrists, heavy armor and robe hems. For a public launch, play through all three difficulties on your target GPUs, check browser performance at the intended resolution and verify usage limits on the chosen host. Custom costumes and motion packs need individual grip and timing review.
