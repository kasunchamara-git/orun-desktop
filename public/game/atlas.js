import {
  districtAt,
  districts,
  sceneProgress,
  litRegion,
  daysLeft,
  missing,
  schools,
  legacies,
  endings,
  fieldFoes,
} from './covenants.js'
import { weapons } from './weapon.js'
import { edges, charms } from './edges.js'

const pin = (g, q, btn) =>
  btn(g.j.data.witnesses.includes(q.id) ? 'Visit again' : 'Follow lead', 'witness:' + q.id, '', g.trial)
export function regionalPanel(g, region, btn) {
  const { j } = g,
    d = j.data,
    q = j.stories[region ?? districtAt(g.hero.pos.z).id],
    i = q.id,
    lit = litRegion(j, i)
  const { scores, percent } = sceneProgress(j, i)
  return `<div class="sub">River atlas　 /　 ${d.passes} crossing passes　 ·　 ${daysLeft(d)} days remain</div>
 <div class="districts">${districts.map((r) => btn(r.name, 'region:' + r.id, i === r.id ? 'active' : '')).join('')}</div>
 <div class="regioninfo"><div><h3>${q.name}　 ${percent}%</h3>
 <p>${lit ? scores.map((s) => s.name + ' ' + s.count + '/' + s.total).join('　 ') : 'Uncharted. Approach a jade bell to reveal these roads.'}</p></div>
 <div>${pin(g, q, btn)}</div></div>`
}
export function veil(ctx, j, screen, dot) {
  for (const q of j.stories) {
    if (litRegion(j, q.id)) {
      dot(q.pos, j.data.witnesses.includes(q.id) ? '#88cdba' : '#fff3ac', 11, 'diamond')
      continue
    }
    const y = screen(q.limit),
      end = screen(districts[q.id - 1]?.limit ?? 5000)
    const mist = ctx.createLinearGradient(0, y, 940, end)
    mist.addColorStop(0, '#101b20')
    mist.addColorStop(0.53, '#26363a')
    mist.addColorStop(1, '#151e24')
    ctx.fillStyle = mist
    ctx.fillRect(0, y, 940, end - y)
    ctx.fillStyle = '#a4926d'
    ctx.font = '18px serif'
    ctx.fillText(q.name, 25, (y + end) / 2 + 6)
  }
  j.shrines.forEach((p, i) => dot(p, j.data.shrines.includes(i) ? '#53ffee' : '#569598', 7, 'diamond'))
}
export function witnesses(g, btn) {
  const { j } = g,
    d = j.data
  const milestones = [
    ['Reach the first bell', !d.approach],
    ['Find a witness', d.witnesses.length > 0],
    ...j.pr.legend.titles.slice(0, 10).map((name, i) => [name, d.chapter > i]),
    ['Pay the debt', d.ending],
  ]
  return `<section class="inklog"><div class="sub">The ninth passenger　 /　 ${d.witnesses.length} of 8 marks</div>
 <h3>${daysLeft(d)} days remain</h3>
 <p>The bell collects four days per seal, two per witness and one per death or completed combat contract. Walking and resting are free. At zero the eight witnesses can no longer pay together. You can still finish your journey.</p>
 <details><summary>Journey milestones　 ${milestones.filter((m) => m[1]).length} / 13</summary><p>${milestones.map(([name, done]) => (done ? '◆ ' : '◇ ') + name).join('　 ')}</p></details>
 <div class="grid">${j.stories
   .map((q) => {
     const done = d.witnesses.includes(q.id),
       need = missing(d, q),
       foe = j.wardens.find((f) => f.district === q.id && !d.kills.includes(f.id))
     return `<div class="item"><div class="sub">${q.name}　 /　 ${done ? q.relic : '2 days'}</div><h3>${q.title}</h3>
 <p>${done ? q.story : need ? 'First complete ' + need + '.' : (foe ? 'Defeat the ' + foe.name.toLowerCase() + '. ' : '') + q.action + (q.id === 0 ? ' on the ledge behind the waterfall. Take the west fork above the first bell.' : '.')}</p>${pin(g, q, btn)}</div>`
   })
   .join('')}</div><details><summary>Possible payments at Crown Sluice</summary>${endings(d)
   .map((v) => '<p>' + (v.open ? '◆ ' + v.action : '◇ ' + v.hint) + '</p>')
   .join('')}</details></section>`
}
export function loadouts(g, btn) {
  const d = g.j.data,
    c = g.combat,
    blocked = !!(g.trial || c.engaged || c.downed || c.move)
  return `<section class="inklog"><div class="sub">Paired schools　 /　 ${schools[d.school]?.name ?? 'Free rotation'}</div>
 <p>Prepare outside combat to equip the pair, tools, medicine order and available charms. Scroll between paired blades. Using another weapon pauses the school bonus.</p>
 ${btn('Free rotation', 'school:-1', d.school === -1 ? 'active' : '', blocked)}
 <div class="grid">${schools
   .map(
     (
       s,
     ) => `<div class="item"><h3>${s.name}</h3><div class="sub">${s.pair.map((i) => weapons[i].name).join(' + ')}</div>
 <p>${s.description}</p><p>${s.edges.map((k) => edges[k]).join(' · ')} · ${s.medicine ? 'Lotus' : 'Dew'} first<br>${s.charms.map((k) => (d.earned.includes(k) ? '◆ ' : '◇ ') + charms[k]).join(' · ')}</p>
 ${btn('Prepare', 'school:' + s.id, d.school === s.id ? 'active' : '', blocked)}</div>`,
   )
   .join('')}</div>
 <div class="sub">Keeper weapons　 /　 ${d.forged.length} of 4</div>
 ${legacies.map(([name, text], i) => `<div class="row"><div>${name}<p>${text}　 ${weapons[i].name}</p></div>${d.forged.includes(i) ? btn(d.variants.includes(i) ? 'Restore original' : 'Fit weapon', 'relic:' + i, '', blocked) : districts[fieldFoes.find((f) => f.weapon === i).district].name}</div>`).join('')}</section>`
}
