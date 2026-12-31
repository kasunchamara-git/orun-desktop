# Highroads · modelling references

Each PNG is a separate source view. Left and right describe the character’s own side. Check the rope and shoulder plates against the front before modelling. These are original AI-generated concept views. Small details differ between angles.

| Character | Front | Back | Left side | Right side |
| --- | --- | --- | --- | --- |
| Anji, cliff courier | [Front](Anji-front.png) | [Back](Anji-back.png) | [Left](Anji-left.png) | [Right](Anji-right.png) |
| Varuk, sluice warden | [Front](Varuk-front.png) | [Back](Varuk-back.png) | [Left](Varuk-left.png) | [Right](Varuk-right.png) |

Anji wears indigo work clothes, an ochre scarf and a coiled rope. Keep the rope clear of the wrist and thigh joint. Give the scarf its own material. Varuk wears bronze lamellar armor over red sleeves, a teal sash and a solar breastplate. Split the shoulder plates so he can fold his arms. The runtime uses alternate palettes of the Nila and Vey stock bodies until fitted GLBs are supplied.

| Weapon | Reference | Model handoff |
| --- | --- | --- |
| Sunspoke | [Full-length polearm](Sunspoke.png) | Split blade, bronze ferrule, shaft and tassels. Leave a straight handhold for the spear grip. |
| Cloudspindle | [Full-length staff](Cloudspindle.png) | Separate the luminous core, frame, ribbons and wrapped handle. Keep the core on an emissive material. |

These two weapon concepts are for modelling. The four existing playable weapons are still built in code.

## Handoff

Use metres, with the floor at zero. Export a neutral A or T pose as an embedded binary glTF. Include a skinned mesh, an armature with named right and left hands, vertex weights and embedded materials. Keep clothing and armor skinned to the body. Keep weapons as separate files with their origin at the primary grip, the tip pointing along local positive Y and no baked character hand.

Press **I → Wardrobe** in a journey. Choose the role, select the local GLB, compare the idle stance, climb, sneak, run, slide, jump and attack, then rotate the camera. Adjust scale, yaw, lift and both hand transforms. Copy the generated role entry. Put the GLB in `public/assets/custom/` and merge the entry into `characters` in `public/assets/manifest.json`. Run `npm run build` and refresh the game. The preview alone changes no files. Custom files are ignored by Git by default.
