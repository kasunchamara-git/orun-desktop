# Desktop release verification

This build was exercised on Linux in Chromium with WebGL2 software rendering. The browser test harness inspected actual WebGL output, console messages and network responses. Hardware frame rate, controller support, mobile devices and external hosting were outside the test scope. Play with mouse and keyboard.

## What was verified

- The static site validation covered local paths, glTF sidecars, import resolution for the shipped modules, animation and scene data, and file name case.
- The main road simulation moved in half-metre steps with world collision enabled and no enemies. It visited each of the ten story targets and all ten main road shrines in sequence over approximately 10,052 metres. A second check computed routes to every landmark, shrine, quest and memory. The second check covers route calculation. Individual off-road approaches need a play session.
- A controlled Chromium session ran the 94 assertions in checks/play.mjs. Combat and exploration tests exercise the live game code. Boss progress is accelerated with scripted damage. The test swaps several bone names on a copy of a built-in rig to exercise the humanoid mapping. Unrelated third-party rigs were not evaluated.
- An additional browser session clicked through the title, oath selection and prologue with browser mouse events. It checked cursor capture, Escape, resuming, wheel switching, right click, rebinding W to Z, marking the first hunt, persistence after reload and playback readiness of both audio streams.
- A separate manifest test supplied invalid image, HDR and custom model bytes. The engine generated four 512 × 512 maps, supplied a sky fallback and retained the original character. The same run accepted an alternative skinned GLB and an external animation slot.
- The optional wardrobe tool regenerated all eight bundled GLBs. Their byte contents matched the game assets.
- The preview images come from the rendering canvas with the HTML overlay excluded. The Storm Eater scene uses a scripted chapter selection. The two scenes illustrate the current art direction.

## Repeat locally

Run the commands in README.md. The server launches in the foreground. Stop it before changing directories. Browser verification uses a separate local port and a temporary profile. It does not modify a normal player save.

## Remaining production work

The most visible limits are shared enemy skeletons, modular scenery, simplified collision footprints, reused attacks and a stylized character finish. For a public launch, play through all three difficulties on your target GPUs, check browser performance at the intended resolution and verify usage limits on the chosen host. Custom costumes and motion packs need individual grip and timing review.
