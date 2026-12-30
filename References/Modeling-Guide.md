# The Debt of Rain · 3D character handoff

Kesara, Ila, Vey and Sova each have four separate 1024 × 1536 concept images on a neutral background. The file name describes which way the face points on the screen. In a left profile, the nose points to the left. Start with the front and back reference. Align the soles, shoulders and pupils in your modeling tool before matching the profile. These are independently generated concept views. Perspective, embroidery and small fasteners can vary between angles. Use the front for face proportions, material colors and panel placement. Favor a consistent silhouette over matching individual folds.

| Model | Proposed height without headpiece | Features worth preserving |
| --- | --- | --- |
| Kesara | 1.82 m | High knot, red scarf, peacock cotton, layered bronze shoulders. Keep the two tails of the scarf independent of the neck. |
| Ila | 1.67 m | Long braid, cream sleeves, loom pattern, little bronze bells. Separate the braid from her back. |
| Vey | 1.87 m | Metal mask, green mantle, large beads, hanging rope knot. The salt impression reuses Vey with a different material. |
| Sova | 1.78 m | High arc crown, embossed wheel, burgundy panels. Separate the panels so she can lunge and turn. |

## Five additional figures

These five folders contain 800 × 1040 orthographic captures of the earlier 0.4 outfits, with blades hidden. The desktop release adds details to the costumes and updates the materials. Front, back, left and right are separate PNGs. Current geometry and rigs are in public/assets/models. The game applies the materials through public/game/actors.js. An external GLB viewer may show the material index colors.

| Folder | File | Identifying details |
| --- | --- | --- |
| Nila | Nila.glb | Round traveling hat, face wrap, blue-green robe and bronze bands |
| Tavi | Tavi.glb | Healer’s head covering and woven pannier |
| Rahu | Rahu.glb | Masked kiln demon with a pair of curved horns |
| Briar-Ox | Thorn.glb | Branched antlers and green spirit light |
| Storm-Eater | Storm.glb | Six horns, segmented wings and violet plates |

## First upload

Start with Kesara. A textured GLB in a relaxed A-pose with the feet at ground level is the most useful file. Name the replacement Kesara-custom.glb. Leave his hands empty. Include the weapon separately if you sculpt one. A rigged file is ideal. An unrigged mesh can also be assessed for topology and scale before skinning. If GLB export is unavailable, send an FBX or Blender file and a ZIP with its textures.

Use meters. For GLB export use Y up. The current combat code uses local +Z as forward. Note any other orientation. Avoid non-uniform scale at the armature root. Preserve an editable high-detail version separately.

For an initial browser test, aim for 20–40 thousand triangles per visible fighter, one or two materials and a 2048-pixel base-color atlas. A tangent-space normal map and packed occlusion, roughness and metalness map are helpful. Treat these numbers as a starting budget. Check real-device memory before raising texture size. Include the packed textures in the GLB.

## Rigging and integration

Leave the bundled models in place. Their vertex colors encode the material table, so they look different in a standard viewer. A new character needs a skinned GLB with conventional PBR materials and a recognized right-hand bone. Follow the manifest example in ASSETS.md. The original files are the fallback for failed custom files.

For the current skeleton, inspect public/assets/models/Kesara.glb. Keep the bind pose and joint hierarchy if transferring skin weights. Use four normalized bone weights per vertex. Check a deep knee bend, overhead cut, block, roll and the hand grip. Keep tassels and hair clear of shoulder joints. For Mixamo rigs, tune grip offsets to the actual hand axes.

The gameplay modules in public/game handle clip blending and bones in actors.js, blade meshes in weapon.js, trail sampling in effects.js and hit windows in combat.js. Align the blade at each impact and check both hands on the twin style. Ila appears in the story and concept art. The eight current in-game bodies consist of Kesara and seven supporting or enemy rigs.

## Three new boss reference sets · 0.6

Each folder contains four separate PNGs. Left and Right describe screen direction. These are costume references for future models. Use the front image as the authority when details differ between views.

| Folder | Suggested height | Rigging notes |
| --- | --- | --- |
| [Marshal Dara](Marshal-Dara) | 1.96 m | Keep the bronze chain on the right shoulder. Give the skirt panels and articulated pauldrons clearance for a two-handed anchor pull. |
| [Glass Widow](Glass-Widow) | 1.84 m before crown | Give both braids their own chains of bones. Separate the glass crown and collar from the split coat. Use an opaque material for the main fabric. |
| [Irav](Irav) | 1.91 m | Separate the bronze neck ring, blindfold and waist bells. Preserve clearance for an overhead strike. |

Use a self-contained GLB with a skinned humanoid, right and left hand bones and embedded textures. Preview both weapon grips in Wardrobe. Choose **Dara**, **Widow** or **Irav** in Wardrobe. Add the exported entry to the characters object in the core manifest. These optional roles use the Vey, Thorn and Rahu base meshes respectively until you supply a custom GLB. You can replace any one of the three independently.
