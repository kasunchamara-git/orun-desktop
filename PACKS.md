# Desktop 0.12 · local content guide

## Start

Use Node 24 and Command Prompt at the repository root. The browser version needs no package install.

```bat
npm run audit:packs
npm run build
npm test
npm start
```

Visit http://127.0.0.1:5173/ in Chrome or Edge. The optional Electron development shell uses port 51731, a separate profile and a sandboxed renderer. The browser preview can stay open.

```bat
npm install --no-save --package-lock=false electron@45.8.3
npm run desktop
```

Run `npm run setup` to build a Windows x64 installer without installing Electron into your checkout. See [Windows packaging](Design/Rain-School.md#windows-packaging). The developer browser checks use Playwright Core as described in README.md.

## Regional packs

The five directories under public/assets/packs are loom, kiln, river, drum and cinder. Each ships with an empty manifest so all roads work offline. Replace the appropriate manifest with a JSON object containing entries. The following example assumes you supply these files next to the manifest. Use only assets you can legally use and distribute. Do not commit licensed raw content without permission. Local payloads are ignored by Git. Keep a separate local copy of populated manifests when deploying the empty shell.

```json
{
  "entries": [
    {"kind":"prop","file":"pier.glb","x":10,"z":4645,"radius":110,"mib":96,
     "instances":[{"x":10,"z":4645,"scale":1,"yaw":0,"lift":0},{"x":11,"z":4620}]},
    {"kind":"surface","slot":"wood","mib":144,
     "maps":{"map":"oak.webp","normalMap":"oak-normal.ktx2","roughnessMap":"oak-r.ktx2","aoMap":"oak-ao.ktx2"}},
    {"kind":"motion","slot":"Sword_Regular_A","file":"cut.glb","clip":"Cut","mib":12},
    {"kind":"audio","slot":"phase2","file":"toll.flac"}
  ]
}
```

- Positions are absolute province coordinates in metres. Positive Z is south. Yaw is in radians, lift is relative to the terrain. Prop instances share a bounding center and stream together. They are static decoration without collision. Split large settlements into nearby groups. Keep routes clear.
- Keep GLBs self-contained with embedded images. Draco, Meshopt and Basis Universal are available locally. Bake texture limits into GLBs before export. Loose surface channels accept JPEG, PNG, WebP and KTX2 with mipmaps to 1024 or smaller. Use the existing surface keys. For mocap, use a named native action as slot and a humanoid skeleton with matching bone names or supported aliases. Translation tracks are stripped during retargeting. Test bind poses in game.
- The audio manifest in public/assets/audio accepts exploration, combat, boss, phase2 and weather. Regional audio overrides these slots. Use a browser-compatible Ogg, WAV or FLAC file for each. Audio is streamed by media elements. Keep the existing storm and tide files for fallback.
- Run the pack audit after local edits. It checks paths, sizes, container signatures, GLB JSON and KTX2 mip ranges. It does not decode every frame or certify rig compatibility. The server supports byte ranges.

## Budget and limits

Use many small assets. The catalog can describe tens of GB. Individual non-audio files are limited to 256 MiB and entries to 512 MiB estimated decoded size. Declare **mib** conservatively with geometry, animation buffers, image storage and mip chains included. A 4096 × 4096 uncompressed RGBA map with mips alone costs about 85.3 MiB. Reserve extra room for driver overhead. Group scans by radius and supply compressed textures.

Selection reevaluates after 12 m, a boundary transition, a cap change or manifest arrival. A neighboring biome is considered within 180 m of a border. The regional allowance is 384, 768 or 1152 MiB at caps 1024, 2048 and 4096. Core meshes, shadows, decoded CPU assets, driver allocations and framebuffers are separate. One regional item decodes at a time. The overlay shows declared pack usage and renderer counters. WebGL2 does not expose exact resident VRAM. Test actual packs and target GPUs before distribution. An inaccurate declaration or an oversized embedded image can exhaust memory. Keep large libraries out of the startup manifest.

## Wardrobe

Open the Arsenal using I, then choose Wardrobe. Select a role to inspect its installed fighter. Change View angle to orbit without changing the exported yaw. After importing a file, changing the role changes the target of your export. Choose Show installed fighter to return to the built-in cast.

Select a local binary GLB or list filenames in public/assets/custom/manifest.json as a JSON array. The model must include a skin and right hand. Select twins to see both hand grips. Adjust scale, lift, yaw and hand-local XYZ translation and rotation. Preview Idle, Run, Swing and Block. Choose the replacement role, copy the entry and merge it into characters in public/assets/manifest.json. Place the GLB under public/assets/custom with the matching name. Rebuild and reload. The file picker previews locally and never uploads your file. Keep all eight original models in place as fallbacks.
