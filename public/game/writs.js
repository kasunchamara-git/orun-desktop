import { schools } from './covenants.js'
import { captains } from './bosses.js'

// Optional feats reset at district boundaries. Everything earned stays with
// the record on a retreat, so a death cannot duplicate the payout.
const tasks = [
  ['Unpick the seam', 'Land Switch-Strikes', 'switch', 3, 0],
  ['Porcelain rain', 'Break a standing guard', 'break', 3, 1],
  ['The wrong reflection', 'Perfectly deflect a blow', 'parry', 4, 2],
  ['The copper sun', 'Land a perfect combo', 'perfect', 3, 4],
  ['The last ferry', 'Strike a burning enemy', 'burn', 5, 3],
  ['A tide between notes', 'Step through an attack', 'step', 2, 2],
  ['Sever the chain', 'Execute a guard', 'execute', 3, 1],
  ['Red in winter', 'Switch to the katana against a bleeding foe', 'stitch', 2, 0],
  ['The sky opens', 'Land a sixth consecutive hit', 'chain', 2, 5],
  ['Last light', 'Strike a foe with a Phantom Surge', 'burst', 2, 5],
]
const counsel = {
  pull: 'Circle the final chain. A missed dodge can drag you into the next strike.',
  echo: 'Move on after a parry. The echo falls where you stood.',
  slag: 'Molten residue will cover the marked ground. Leave the circle after the last cut.',
  thrust: 'Sidestep the gold line to expose the captain’s back.',
  brace: 'Bashpole or a heavy cut can open the captain’s raised shield.',
  ring: 'Retreat beyond the bronze ring or cross its rim with a dodge.',
  geyser: 'Watch the floor after the final strike. Keep a dodge for the rising water.',
}

export function writ(plan) {
  const [title, text, event, amount, school] = tasks[(plan.kind * 3 + plan.act) % tasks.length]
  return { title, text, event, goal: amount + Math.floor(plan.act / 4), school }
}
export function credit(run, action) {
  if (!run?.active || run.settled) return
  const { record, plan, g } = run
  const { event, title, goal } = writ(plan)
  if (action !== event || record.paid) return
  record.feats = (record.feats || 0) + 1
  if (record.feats === goal) {
    record.paid = true
    g.j.data.writs ??= []
    if (!g.j.data.writs.includes(plan.id)) {
      g.j.data.writs.push(plan.id)
      g.j.award([1, 1, 1, 3])
      g.sound.fx('bell')
      g.note(title + '　 /　 Writ fulfilled · Ancient Seal and supplies', 2600)
    }
  } else g.j.save()
}
export function fieldNotes(run, btn) {
  const { plan, record, g } = run
  const { title, text, goal, school } = writ(plan)
  const loadout = schools[!run.seeking && run.task?.kind === 'fuse' && !run.burnt ? 3 : school]
  const [captain, , , tactic] = captains[plan.kind]
  const equipped =
    g.j.data.school === loadout.id &&
    loadout.edges.every((n, i) => n === g.j.data.edges[i]) &&
    loadout.pair.includes(g.j.data.weapon)
  return `<div class="writ">
    <div class="sub">Optional writ　 /　 ${record.paid ? 'Fulfilled' : (record.feats || 0) + ' of ' + goal}</div>
    <h3>${title}</h3><p>${text}. Earn an Ancient Seal, one shard, one amber and three dust.</p>
    <details><summary>${captain}　 ·　 Field notes</summary><p>${counsel[tactic]}</p></details>
    <p>${loadout.description}</p>
    ${btn((equipped ? 'Equipped · ' : 'Prepare · ') + loadout.name, 'school:' + loadout.id, '', equipped || g.combat.engaged || !!g.combat.move || g.combat.downed)}
    <small>Changes your weapon pair, tools, medicine order and available charms.</small>
    </div>`
}
