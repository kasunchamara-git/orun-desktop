import { fieldNotes } from './writs.js'
import { journeyClock } from './playtime.js'
import { accounts, houses, patrons, chapters } from './depositions.js'
import { row, elapsed, quota, charters, pathTo } from './inquest.js'
import { dist } from './core.js'
export function testimony(run, btn) {
  return (
    '<p>' +
    accounts[run.plan.id] +
    '</p><p>Who should keep this account?</p>' +
    houses
      .map(([name, task, bonus], i) =>
        btn(name + ' · ' + task + '<small>' + bonus + '</small>', 'give:' + i, 'ledger-pick'),
      )
      .join('')
  )
}
export function ledger(g, btn) {
  const d = g.j.data
  if (!d.longRoad) return ''
  const act = Math.min(d.chapter, 9),
    list = row(act).sort((a, b) => dist(g.hero.pos, g.j.locations[a]) - dist(g.hero.pos, g.j.locations[b]))
  const found = list.filter((id) => d.testimony[id] != null).length
  const [title, clue, solution] = chapters[act]
  const line = (id) => {
    const name = g.pr.data.sites[id][2],
      n = d.testimony[id]
    if (n != null)
      return (
        '<details><summary>◆ ' +
        name +
        '　·　' +
        houses[n][0] +
        '</summary><p>' +
        accounts[id] +
        '</p></details>'
      )
    const rank = d.ledgers[id]?.step
    return btn(
      name + (rank != null ? '　' + rank + '/10' : ''),
      'district:' + id,
      g.j.pin === g.j.locations[id] ? 'primary' : '',
    )
  }
  return (
    '<section class="casebook"><div class="sub">The hundred names　 /　 ' +
    elapsed(d.played) +
    '　·　' +
    Object.keys(d.testimony).length +
    ' accounts · ' +
    (d.writs?.length || 0) +
    ' writs</div><h3>' +
    title +
    '　 ' +
    found +
    ' / ' +
    quota +
    '</h3><p>' +
    clue +
    ' ' +
    (found >= quota ? solution : 'Track a district and enter at its village centre.') +
    '</p><div class="register">' +
    list.map(line).join('') +
    '</div>' +
    journeyClock(d) +
    '<details><summary>Patrons and earlier chapters</summary>' +
    houses.map(([n, , bonus], i) => '<p>' + n + ' · ' + patrons(d, i) + '　' + bonus + '</p>').join('') +
    chapters
      .slice(0, act)
      .map(
        ([name, , end], i) =>
          '<h3>' +
          name +
          '</h3><p>' +
          end +
          '</p><div class="register">' +
          row(i).map(line).join('') +
          '</div>',
      )
      .join('') +
    '</details></section>'
  )
}
export function ledgerMap(run, btn) {
  const { plan, record, current } = run
  const line = pathTo(plan, current.id, run.destination)
  const [title, summary] = charters[plan.kind]
  const seen = new Set(record.seen)
  const parts = []
  for (const c of plan.cells) {
    const end = c.id === run.destination
    if (!seen.has(c.id) && !end && !line.includes(c.id)) continue
    const x = c.u * 28 + 15,
      y = c.v * 28 + 15
    for (const next of c.links) {
      const n = plan.cells[next],
        route = line.includes(next) && line.includes(c.id)
      if (!route && !seen.has(c.id)) continue
      parts.push(
        '<path d="M' +
          x +
          ' ' +
          y +
          ' L' +
          (n.u * 28 + 15) +
          ' ' +
          (n.v * 28 + 15) +
          '" stroke="' +
          (route ? '#eab871' : '#425855') +
          '" stroke-width="2"/>',
      )
    }
  }
  for (const c of plan.cells) {
    const active = c.id === current.id,
      end = c.id === run.destination
    if (!seen.has(c.id) && !end && !line.includes(c.id)) continue
    const x = c.u * 28 + 15,
      y = c.v * 28 + 15
    const fill = active
      ? '#a6f3dc'
      : end
        ? '#ef7560'
        : line.includes(c.id)
          ? '#dfb474'
          : c.exhibit && !record.evidence
            ? '#5ccafe'
            : c.cache && !record.loot.includes(c.id)
              ? '#fff5da'
              : '#4e6966'
    parts.push(
      '<circle cx="' + x + '" cy="' + y + '" r="' + (active || end ? 8 : 4.5) + '" fill="' + fill + '"/>',
    )
  }
  return (
    '<div class="court-map"><svg role="img" aria-label="Explored courts and route" viewBox="0 0 ' +
    plan.w * 28 +
    ' ' +
    plan.h * 28 +
    '">' +
    parts.join('') +
    '</svg><section><div class="sub">' +
    run.title +
    '　/　' +
    elapsed(run.data.played) +
    '</div><h3>' +
    title +
    '</h3><p>' +
    summary +
    '</p><div class="sub">Step ' +
    Math.min(record.step + 1, 10) +
    ' / 10 · ' +
    record.killed.length +
    ' fallen</div><h3>' +
    run.objective +
    '</h3><p>Jade marks your position. Gold leads to the red court. White marks a cache. Use Windstep to follow the trail until the watch spots you.</p><p>Each completed step is a checkpoint. Unfinished escorts restart at the last checkpoint.</p>' +
    (plan.evidence
      ? '<p>◆ ' +
        plan.evidence.info[0] +
        ' · ' +
        (record.evidence
          ? plan.evidence.info[2]
          : 'Look for a plinth between jade lamps. Take the evidence before the last court.') +
        '</p>'
      : '') +
    fieldNotes(run, btn) +
    btn('Return to province', 'withdraw', '', run.g.combat.engaged || !!run.g.combat.move) +
    '</section></div>'
  )
}
