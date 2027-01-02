# Asset guide

## The Hundred Names 0.13

The [credits](public/assets/notices/credits.txt) list nine new CC0 model sources and four material sets. The new models are locally simplified GLBs with separate leaf masks where needed. The four surface sets contain albedo, OpenGL normals, roughness and occlusion. No pack download is needed for these assets.

The optional `lod` sidecar replaces only the triangle indices beyond the `near` distance in metres. The two draws share vertex attributes and textures. For a new model remove both fields until a matching index file exists. See the [field guide](Design/The-Hundred-Names.md#how-it-fits-together) for the encoding.

## Heron Cut 0.11

See [asset origins and licences](public/assets/notices/credits.txt) for the local Poly Haven scans and JPEG maps. Nine simplified models add a rock face, moss-covered rocks, grasses, roots, bark, casks, buckets, pottery and crates. They share the prop loader with the existing glTF collection. The four cutout foliage entries use a separate grayscale mask. A low texture cap limits the full-resolution surface maps. The optional court pack is unchanged.

Two new speaking roles reuse the Anji and Varuk appearances. The four keeper weapons use the corresponding base rig and move set with new geometry and effects. No game footage or third-party game assets are embedded in the build.

## Highroads 0.8

[Anji and Varuk](Art/Highroads/README.md) use stock Nila and Vey bodies with separate color palettes until supplied GLBs replace them. Sunspoke and Cloudspindle are modelling references. [The handbook](Orun-Desktop-0.8-Handbook.md) covers character fitting, playable actions and the local HD install. The court surfaces are generated locally by tools/stonework.mjs. The site IDs in public/game/places.js correspond to routes.json. Change the court version in the generator when changing a baked material recipe.

The shipped manifest is **public/assets/manifest.json**. The game reads it on startup. Use standard JSON, save your changes and reload. Paths are case sensitive, relative to **public/assets/**. Keep all original character slots and model files as fallbacks. Make a backup of the manifest before editing. Validate local changes with `npm run build`.

The runtime includes the glTF 2 loader, Radiance HDR loader, skeleton utilities and FXAA shader. It uses locally packaged Quaternius and Poly Haven derivatives. No external asset URL, paid key, access token or cloud service is required. For additional resources you can supply CORS-enabled HTTPS URLs. Local hosting is preferable for multi-file glTF assets. Signed download links expire and marketplace pages return HTML. Neither works as a durable model path.

## Cast and encounters

These 12 local derivatives come from [the supplied model snapshot](https://github.com/kasunchamara-git/3d-models/tree/867e2de6d9569fdb5c510628fd442144f49a1eb6). See [cast credits](public/assets/notices/cast.txt) for the four CC BY 4.0 attributions. No open license was embedded in the other eight source files. Confirm your distribution rights before reusing those models elsewhere.

| Role | Appearance | Fallback | Triangles | GLB size |
|---|---|---|---:|---:|
| Ila | Echo on the opening road, 25 m north of the bell | Tavi | 77,129 | 2.50 MiB |
| Irav | Hollow Monk, seal 7 and monk patrols | Rahu | 81,359 | 2.73 MiB |
| Kesara | Player and title screen | Kesara | 85,271 | 2.83 MiB |
| Knight | Heavy guards, shrine ambushes and swordmaster duels | Vey | 56,928 | 2.33 MiB |
| Dara | Marshal Dara, seal 5 | Vey | 63,969 | 2.50 MiB |
| Vey | Salt Impression and Master Vey, seals 1 and 8 | Vey | 116,952 | 3.19 MiB |
| Sova | Regent Sova, seal 10 | Sova | 122,942 | 3.47 MiB |
| Widow | Glass Widow, seal 6 | Thorn | 74,629 | 2.66 MiB |
| Behemoth | Ash patrols and hunts 1 and 5 | Thorn | 66,058 | 1.76 MiB |
| Krovath | Bloodhorn patrols and hunts 3, 6 and 9 | Thorn | 52,799 | 1.91 MiB |
| Nyra | Swift patrols, ambushes and swordmaster duels | Nila | 24,021 | 3.80 MiB |
| Rhaum | Hunts 2, 7 and 10 | Rahu | 70,728 | 2.33 MiB |

Hunt numbers follow the ten seals in story order. The Briar Ox also appears in hunts 4 and 8. Patrol names and enemy classes are separate from the displayed bodies. The original Rahu, Nila, Thorn, Tavi and Storm still appear in the campaign. Existing saves retain their chapter, shrine and encounter IDs.

The **bound** profile shares the original 65-joint bind frame and all 29 clips. It preserves the imported UVs, normals, material channels and embedded textures. Use **humanoid** for ordinary third-party rigs. **orun** expects the special material indices on the original eight rigs. Each equipped weapon is attached at runtime. Hands use rigid wrist weights. Cloth, ornaments and armor follow the skeleton without separate cloth physics. Fast poses can show clipping, especially on long hems and bulky enemies.

The initial load includes Kesara, Vey and Tavi. Other roles load in the background. A nearby encounter or a Wardrobe request can bring a pending role forward. One shared request serves all instances. If the body arrives during a fight, the actor retains its state and weapons. This finite cast stays cached until game disposal. Regional packs have a separate memory budget.

### Rebuilding these bodies

The optional Python workshop is specific to the pinned files and rejects changed geometry. Running the game requires none of these steps. To rebuild from the game root with Python 3.10+ and Node installed, use a fresh directory for the source checkout. The commands below use Windows Command Prompt.

```bat
git clone https://github.com/kasunchamara-git/3d-models.git ..\orun-cast-source
git -C ..\orun-cast-source checkout --detach 867e2de6d9569fdb5c510628fd442144f49a1eb6
python -m pip install numpy scipy pillow
npm install --no-save --no-package-lock gltfpack@1.3.0
python Workshop\bind_cast.py ..\orun-cast-source --gltfpack node_modules\.bin\gltfpack.cmd
```

The script simplifies dense files, measures the sleeve and limb regions, smooths skin weights across welded seams, binds each mesh to the existing skeleton and embeds resized maps. The final pass uses EXT_meshopt_compression. To check a single role append `--only Kesara`. Review the files under `Workshop/built/cast` before copying any approved output to `public/assets/models/cast`. The original assets and manifest stay untouched by the script.

## Replace a fighter

Create **public/assets/custom**. Export a skinned GLB with the feet at the origin, Y up, facing local +Z, real metre scale, embedded materials and four weights per vertex. Leave both hands empty. Put your new file there. Replace the value at **characters.Kesara** with an object like this one, changing the file path and any clip names to match your model.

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

Use radians for rotations. The hand offsets above suit the supplied skeleton. Adjust for your wrist origins, units and axes. The positive local Z axis of a weapon runs along its blade. If a source uses centimetres on the hand bones, compensate with grip scale. Leave the profile **orun** exclusively on the built-in models. Their vertex colors store material indices.

Core slots are Kesara, Vey, Sova, Nila, Tavi, Rahu, Thorn and Storm. Independent slots include Dara, Widow, Irav, Ila, Knight, Nyra, Behemoth, Krovath and Rhaum. Choose Wardrobe in the pause menu to calibrate and export a replacement. The loader accepts humanoid bone names such as hand_r, pelvis, upperarm_r and common Mixamo equivalents such as mixamorigRightHand, mixamorigHips and mixamorigRightArm. It maps rotation tracks relative to the source and destination bind frames. It skips root motion for retargeted clips. A failed custom download, an unskinned replacement or a missing right hand falls back to the original body. An unusual rest pose, weapon axis or proprietary hierarchy may require editing in Blender. Check wrist rotation, knee clearance, foot sliding and the first strike before replacing the whole cast.

## Replace a move

The 29 bundled clips live in **models/Kesara.glb** and are shared by the other rigs. The game tries a global motion override first, then a named clip embedded in the replacement body, then the built-in animation. Supply the source skeleton with your external GLB. For example, after placing the file, set **motions** to the following object.

```json
{
  "Sword_Regular_A": { "file": "custom/cut.glb", "clip": "Cut" }
}
```

For a model-specific clip, use the **clips** field on the fighter instead. Key slots include Sword_Idle, Sword_Regular_A, Sword_Regular_B, Sword_Regular_C, Sword_Attack, Sword_Dash, Sword_Heavy_Combo, Sword_Regular_Combo, Sword_Block, Melee_Hook, Punch_Cross, Roll, Hit_Chest, Hit_Knockback, Death01, Spell_Simple_Shoot, Walk_Loop, Jog_Fwd_Loop and Sprint_Loop. Combat timing is authored around the original cuts. If the new contact frame differs substantially, trim the move in your animation editor. Converting FBX or BVH to GLB takes a separate export step.

## Place a prop

Use unpacked glTF with its PNG/JPEG textures and binary sidecars, or preferably a single GLB. Use static meshes and bake transforms. Draco, Meshopt and Basis KTX2 decoders are bundled. For large regional content use the [pack guide](PACKS.md). For a stone lion, add a member inside **props** after copying your model into the custom directory.

```json
"lion": { "file": "custom/lion.glb", "scale": 1 }
```

Then set **placements** or append another entry to its array.

```json
[
  { "prop": "lion", "x": -3.4, "z": 4640, "scale": 1, "yaw": 1.57, "lift": 0, "radius": 0.65 }
]
```

X increases east, Z increases south. Each coordinate lies between −5000 and 5000. Lift is relative to the terrain. Radius adds a circular collision footprint. Omit it for scenery. Keep props clear of roads, bridge approaches, chests and spawn positions. Existing prop slots can also be replaced globally. Check the supplied source dimensions before choosing the scale.

## Terrain and textures

Change an entry inside **surfaces**. The built-in keys are paving, stone, wood, mud, leather and cliff. A new surface key can be selected by the **surface** property of a prop with UVs. A missing or unreadable texture channel is generated from a seamless seeded height field. Failure of an optional prop omits that prop. A missing sky uses a synthetic horizon. The terrain file, route JSON, legend, manifest, original rigs, vendor modules and fonts are core files. Keep them intact.

```json
{
  "albedo": "custom/path-color.jpg",
  "normal": "custom/path-normal-gl.png",
  "roughness": "custom/path-roughness.jpg",
  "ao": "custom/path-ao.jpg"
}
```

Use sRGB for color, OpenGL tangent space for normal maps and linear grayscale for the remaining maps. Roughness uses green, ambient occlusion uses red. A packed ORM file can serve both of those paths. Use a 2:1 equirectangular Radiance HDR file for **sky**. The environment is set to 0.35 intensity. Wet patches blend toward roughness 0.10–0.25. Lighting, ACES, FXAA and bloom compositing are in **public/game/renderer.js**.

## Optional sources and permissions

Poly Haven, ambientCG, Quaternius, OpenGameArt, Sketchfab, CGTrader, Fab and Mixamo have different asset formats and distribution terms. Check the individual download, attribution and redistribution permissions before placing any file in a public repository. Free access alone does not establish CC0 status. Convert supported downloads to standard uncompressed GLB or the texture formats above. Keep any required license and creator credits with your distribution. No marketplace login, scraper or automated download is built into the game.

## Optional offline rebuild

The game runs directly from public. The Workshop is for artists who want to regenerate the supplied rigs or terrain. Its Linux build uses Python 3, NumPy, SciPy, Bash and g++. It does not install software or fetch assets when invoked. From the root in a compatible development environment with these dependencies already present, run the desired command.

```bash
bash Workshop/rebuild.sh
python3 Workshop/province.py
```

The first command compiles the offline mesh ordering and track reduction helpers, then generates all eight models. The second bakes the height and road-distance grid and the matching route layout. Inspect the results in **Workshop/built** before copying any outputs over the runtime files. Keep the world legend synchronized when changing sites. The three source animation and character files under Workshop/deps are separate from the runtime. Keep the Workshop outside the hosting output.
