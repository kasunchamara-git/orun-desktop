# Desktop release verification

This build was exercised on Linux in Chromium with WebGL2 software rendering. The browser test harness inspected actual WebGL output, console messages and network responses. Hardware frame rate, controller support, mobile devices and external hosting were outside the test scope. Play with mouse and keyboard.

## Rain School 0.12

- `npm run build` verified 208 local dependencies and 229 public files totalling 189.0 MiB.
- `npm test` passed the 100 ridge and site checks, ten story approaches, underground paths, landings, eight witness routes, endings and the three new training branches. Free tuition, refund behavior and exclusion from trial combat passed.
- `npm run test:browser` passed 317 assertions in Chromium with WebGL2 and SwiftShader. These included key 6, purchases, persistence, prerequisite and duplicate rejection, guarding after contact, the remaining parry window after a committed swing, pursuit, reversal, armour, medicine charges, a third parry, the free Edge, execution rewards and exact refunds at a lit bell. Separate GPU checks covered near-water reflection quality and fallback, region cleanup, surface rendering, the Rainworks and the return to the surface. No console errors or failed HTTP requests were observed.
- `npm run setup` cross-compiled the Windows x64 standard installer with Electron 45.8.3 and NSIS 3.11 on Linux. The test executable was 309,890,730 bytes. The archive test and SHA-256 check passed. After extraction, the complete public tree, desktop entry point and server matched the source files byte for byte. Node served the extracted copy on 51731 alongside the web build on 5173. Both returned the index, scripts, manifest and model, and both returned HTTP 206 with the correct 48-byte terrain range.
- The Windows interface, GPU performance on a gaming PC, real-time fight balance and optional HD installer still need device testing. The installer is unsigned. See [Rain School](Design/Rain-School.md) for the commands and captured game views.

## Heron Cut 0.11

- `npm run build` verified 196 local dependencies. The core build contained 217 public files totalling 174.8 MiB. The local server at `http://127.0.0.1:5173/` returned HTTP 200 for the index, main and precinct modules, asset manifest and mossy rock model.
- `npm test` sampled both approaches to Heron Cut and the seven additional witness paths at intervals up to 20 cm. It checked both ferry stops, the eight district records, all eight ending conditions, the calendar limit, keeper rewards and combat bonuses. The regression pass covered ten goals, 100 site plans, 100 climbable ridges, 40 landings, 24 underground corridor walks and 81 guided walks.
- `npm run test:browser` passed 281 checks in Chromium 141 with SwiftShader, including the return from the Rainworks, witness interactions, weapon drops, persistent clears and free passage. The WebGL2 draw check passed and the harness saw no browser errors or failed HTTP responses. A separate click test captured the mouse, opened the map from the keyboard and recaptured the mouse on return.
- The [field guide](Design/Heron-Cut.md) shows captured scenes from the core game. The checks use controlled game time and position the player at test sites. They do not establish play duration or hardware performance. The optional 10.94 GiB paving bank was outside this run.

## The Rainworks 0.10

- The core build verified 161 local dependencies and measured 128.4 MiB across 180 public files. The optional HD paving bank was not installed for these tests.
- The route checks cover 100 site plans, 100 climbable ridges, ten seals and all five story sites. They also check the approaches to all 40 ferry landings, both directions of the 12 underground links and 81 room-to-room navigation cases.
- The Chromium suite passed 237 gameplay checks, including the descent, map, feeder wheels, final regulator, persistent progress and return to daylight. The harness uses controlled game time and positions the player for individual tests. The screenshots in [the guide](Design/Rainworks.md) were captured in the game using the core assets.

## Hands of Orun 0.9

- The core build verified 153 local dependencies. The public tree measured 128.4 MiB. A local HTTP check retrieved the title screen and updated entry module on port 5173.
- The road simulation reached all ten seals. It also checked the five story sites and their 14 points against terrain and static collision, then tested the dynamic gate at closed, intermediate and open angles.
- The browser suite includes 198 gameplay assertions. It checks interactions, interrupting a pickup, the returning escort, one-time rewards, shrine rest, gathering in reverse order, cable timeout and release, a free bridge grapple, wrong and correct bell sequences, two separate palace outcomes, older saves, journal tracking, trial isolation, deliberate counter timing, target switching, left steering, a vault, diving contact and a running leap.
- The browser harness positions the player at test locations and advances deterministic game time. The screenshots in the guide are WebGL2 captures. The test exercises local texture, motion and audio pack replacement and disposal. The optional 100-file HD paving bank is unchanged and was not regenerated in this pass.

## Highroads 0.8

- A clean source checkout passed the core build, road simulation and 144 gameplay assertions in Chromium. The public folder measured 128.3 MiB before the HD install.
- The simulator checked 100 different site plans and 100 distinct, safe terrain peaks. Ten story destinations, the main crossing and shrine routes passed with physical road collision enabled.
- In Chromium the player reached the Loom summit from partway up the slope using movement inputs. The check covers the climb animation, positive elevation change, arrival and exactly one reward on revisiting. Both new contacts offered the expected map pin. A sprint slide, heel kick, leap height and diving cut passed state and contact checks.
- The full install was regenerated from a clean source tree. Both runs produced 100 unique files with matching hashes per site. The bank measured 11,744,051,200 bytes and the full public folder measured 11,328.3 MiB. Verification read every file.
- The HD browser run loaded the 112 MiB source for Loom Village, applied its 1024-pixel maps and released both textures, then rendered the Thunder Pine maps at 4096. The final harness completed with no reported browser errors or failed HTTP requests.
- A separate preview run failed when two software-rendered Chromium sessions overlapped. The loader now filters the HTTP stream in row groups. A subsequent single-session tour rendered all four preview locations. Concurrent software-rendered sessions and hardware performance remain unverified.
- The previews show the game canvas before the final adjustment to distant mountain heights and regional foliage. They omit the HTML HUD. The browser harness accelerates encounters and manually advances frame time. A human playthrough is still needed to judge animation contact and difficulty.

## Earlier release checks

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
