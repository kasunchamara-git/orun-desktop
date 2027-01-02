// In later acts the watch moves evidence into a dead end. The player can
// choose to retrieve it before or after passing its branch. One collectable
// is required per district, with optional supply caches at the other ends.
export const exhibits = [
  null,
  [
    'Speaking tile',
    'Listen to the glaze',
    'The clay is still warm. A voice inside recites the hours of a double shift.',
    'sherd',
  ],
  [
    'Crooked spindle',
    'Check the weaving',
    'Two uniforms. One loose stitch beneath the cuff. Ila marked the original.',
    'pail',
  ],
  [
    'False weight',
    'Weigh the token',
    'An empty coin sounds dull. The children hidden on the return cart were real.',
    'gravel',
  ],
  [
    'Slate primer',
    'Read the sums',
    'Twenty pupils, four benches, one half loaf. The last entry is a river depth.',
    'teaChest',
  ],
  [
    'Copper reed',
    'Listen at the outlet',
    'A voice under the water asks you to leave the grate open.',
    'sherd',
  ],
  [
    'Sentence plate',
    'Lift the plate',
    'The condemned were charged for the metal that carried their names.',
    'teaChest',
  ],
  [
    'Winter grain',
    'Inspect the ration',
    'Inside a sealed measure of rice, a miller hid the order to turn families away.',
    'pail',
  ],
  [
    'Kiln witness',
    'Recover the casting',
    'A clause cut from the law still reads clearly in the bed of ash.',
    'splinters',
  ],
  [
    'Sluice tooth',
    'Take the lost gear',
    'A sliver of bright brass that fits no lock. There must be a second wheel.',
    'sherd',
  ],
]
export function evidence(plan) {
  if (!plan.act) return
  // The original graph is a tree. Pick a branch beside one of the middle
  // stages and send the player through its real passages, never through a wall.
  const checkpoints = plan.steps
  const options = []
  const visit = (cell, from, distance, fork) => {
    if (cell.links.length === 1) {
      const stage = checkpoints.findIndex((s) => s.offset > fork)
      if (stage >= 1 && stage <= 8) options.push({ cell, distance, stage })
    }
    for (const id of cell.links) {
      const n = plan.cells[id]
      if (id !== from && n.mile == null) visit(n, cell.id, distance + 1, fork)
    }
  }
  for (const id of plan.spine) {
    const c = plan.cells[id]
    for (const i of c.links) if (plan.cells[i].mile == null) visit(plan.cells[i], id, 1, c.mile)
  }
  // A stage in the open court is still valid if the only dead end is the exit.
  const desired = 4 + (plan.id % 7)
  const cost = (q) => Math.abs(q.distance - desired) + Math.abs(q.stage - ((plan.id % 6) + 2)) * 0.5
  const choice = options.sort((a, b) => cost(a) - cost(b))[0]
  const stage = choice?.stage ?? 4
  const cell = choice?.cell ?? plan.cells[checkpoints[stage].room]
  plan.evidence = { stage, room: cell.id, info: exhibits[plan.act] }
  cell.exhibit = true
}
export function caseScript(scripts, act, kind) {
  const line = scripts[kind].split(' ')
  // The opening ten jobs teach the individual verbs. Later ones splice a
  // chapter complication into the middle, retaining each profession's entry.
  if (act > 0) {
    const trouble = [
      '',
      'fuse valve guard',
      'cipher trace rescue',
      'key ambush guard',
      'rescue escort ambush',
      'bell valve cipher',
      'guard key escort',
      'ward rescue guard',
      'ambush fuse trace',
      'valve guard cipher',
    ][act].split(' ')
    line.splice(1 + ((kind * 2 + act) % 6), 3, ...trouble)
  }
  return line.concat('seal')
}
