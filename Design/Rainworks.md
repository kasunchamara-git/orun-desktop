# Orun 0.10 · The Rainworks

The first jade ring on the left is a way down. The golden light further along the same street is the key to the rescue. Either can come first.

[Environment plan and timestamped study](Environment-Plan.md) · [Controls and installation](../README.md) · [Verification](../CHECKS.md)

![Loom Market and the jade descent](../Preview/Rainworks-Market.jpg)

## A route through the update

1. Start at Loom Village or travel there from a lit shrine. If you are elsewhere, open **N** and look for **Water for the west fields**. Choose a hoist to pin. In a fresh journey, look just past the large bell on your left.
2. Stand in reach of the jade down arrow. Press **G** when the prompt says **Descend to the Rainworks**. Wait for any active combat or interaction to finish. You do not have to open the street or spend a Spark.
3. In Chainwell face the row of lamps. Forward leads down to the Confluence. West leads to the first valve at Salt Teeth. **M** shows the entire underground footprint with your heading, the plotted path, five lift rings and four wheels. **N** shows discoveries. Rebound keys follow the Controls menu.
4. Walk the galleries with **WASD**, hold **Left Shift** to sprint, or select a destination on **M** and press **T** to follow the route. Press **T** again to stop. The needle points to the next stretch of the route. The number is the direct distance to the destination.
5. Turn the three feeder valves with **G** in any order. An operated wheel spins and changes from gold to jade. The fourth wheel at the Crown Engine needs all three. Each feeder pays one Blackstone Shard, one Sha-Chi Amber and one Remnant Dust. The regulator pays three shards, two amber, one Ancient Seal and five dust. When you return above ground, look for water in the field furrows.
6. You can leave early. Pick any lift on the map and use **G** beneath its raised up arrow. The lift takes you to the corresponding surface site. Cross the nearby shrine radius to register a checkpoint. Loading a saved game uses the latest shrine. The discovered rooms and operated valves survive a reload. Starting a new journey clears them.

![Local map with the route to a selected wheel](../Preview/Rainworks-Map.jpg)

## Where the shafts lead

| Surface hoist | World X, Z in metres | Lower chamber | Look for |
|---|---|---|---|
| Loom Market | −3.64, 4643.1 | Chainwell | Suspended bronze, masonry, lamp pedestals |
| Kiln Yard | −399.7, 1644.9 | Copper Furnace | Hot vents, copper conduits and red pillars |
| Vows Landing | −31.6, 456.8 | Sunken Archive | Wet planks, shelving and rolls of records |
| Drum Gates | −423.6, −1291.1 | Choir of Bronze | Bell pairs and the red hanging screens |
| Crown Sluice | 108.4, −4635.1 | Crown Engine | Furnace grilles, flywheels and the final regulator |

The other four chambers are Salt Teeth, the Confluence, Starcap Grotto and the Hall of Roots. The optional route is for exploration and the water puzzle. Enemies and offensive skills stay on the surface. Movement, dodging, the map, inventory, journal and medicines work below. A lift changes scenes immediately. There is no simulated lift ride.

![Timber ribs and inlaid markers lead down to the Confluence](../Preview/Rainworks-Gallery.jpg)

![Starcap Grotto](../Preview/Rainworks-Starcap.jpg)

![The Crown Engine](../Preview/Rainworks-Engine.jpg)

## The daylight route

Walk through the first gate and take the opening on the left by Ila to the fenced crop beds. Come back toward the footbridge for a street fight below the keep. Beyond the first story site, the road crosses the first shallow valley stream near Z 4400. Follow the main road to the Vows and walk down the side ramps to the ferry decks. The deep river still requires a bridge or grapple. The covered boats are scenery.

![The field behind the market](../Preview/Rainworks-Fields.jpg)

![A wadeable channel through the valley](../Preview/Rainworks-Ford.jpg)

![One of the forty ferry landings](../Preview/Rainworks-Wharf.jpg)

![Crown Sluice seen from its shrine](../Preview/Rainworks-Crown.jpg)

## Implementation notes

- The province retains its 10 × 10 km survey, road graph, heights, ridges, 100 landmark plans, story anchors, saves and model bindings. New development is deterministic. The plot pass currently selects 4,118 house or shop plots, 2,795 field plots and 43 keep plots across the province. A separate hand-laid street adds merchant buildings and the Loom keep. Counts describe repeated modular structures and land uses. Houses and keeps have exterior collision and are not furnished interiors.
- **landscape.js** allocates plots against road clearance, protected positions, ridge and channel exclusion, corner heights and previously claimed space. The layout persists in a tile index. **quarters.js** builds roof ridges, screens, shop counters, market goods, stone foundations and lookout towers. **canopy.js** generates a small cutout branch texture in memory. Foliage and buildings share geometry via instance batches. **world.js** streams the 3 × 3 surface window and disposes the outgoing tiles.
- **estuary.js** samples eight channels at 4400, 3450, 1870, 740, −780, −1910, −3380 and −4220 metres of Z before lateral bends. The mesh follows the height data and the movement surface dips into the channel. The river effect is a visual flow shader. It does not simulate a watershed. All ten main bridges have four additional landings with collision-aware ramps.
- **depths.js** holds the underground survey. Its 249 six-metre cells cover 8,964 square metres before props. Nine rooms and twelve two-way links span three elevations at −44, −49 and −55 m. Route search checks entire spans between adjacent cells against walls, machinery and columns. A separate local coordinate system compresses kilometres of travel into a walkable network.
- **rainworks.js** creates the second scene on first entry. **undercity.js** switches the hero, navigation, prompts, discovery records and one-time rewards. Surface updates pause. The loaded surface tiles remain in memory for the return journey. The lower scene is reused. Both use the same renderer. The surface sky, actors and rain are excluded below. Weather audio fades down and the works have a separate water-drop sound.
- The static project plays without extra assets. The existing optional HD court pack is unchanged. These screenshots come from the game with the core assets. The reference video's artwork and footage are not part of the repository.
