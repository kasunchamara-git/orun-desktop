// Local only. No clock participates in unlock logic. Telemetry lives in the
// current journey, so the HUD, ending and saved report describe the same run.
import { elapsed } from './inquest.js'
import { chapters } from './depositions.js'

export function countPlay(g, seconds, hidden) {
  const d = g.j.data
  if (
    !d.longRoad ||
    !d.active ||
    d.ending ||
    g.menu ||
    g.trial ||
    g.transition ||
    hidden ||
    g.combat.downed ||
    d.chapter >= 10
  )
    return
  const engaged = g.combat.engaged
  const acting = engaged || g.course.length || g.combat.move || g.input.down.size || g.passages.action
  if (acting) g.inactive = 0
  else g.inactive = (g.inactive || 0) + seconds
  if (g.inactive > 30 || seconds > 2 || seconds <= 0) return
  const act = (d.times[d.chapter] ??= { road: 0, courts: 0, combat: 0, deaths: 0 })
  const previous = d.played
  const key = engaged ? 'combat' : g.run.active ? 'courts' : 'road'
  act[key] += seconds
  d.played += seconds
  if (Math.floor(d.played / 30) !== Math.floor(previous / 30)) g.j.save()
}
export function journeyClock(d) {
  const minutes = (v) => Math.floor(v / 60) + 'm'
  const rows = d.times
    .map((t, i) =>
      t
        ? '<tr><td>' +
          chapters[i][0] +
          '</td><td>' +
          minutes(t.road) +
          '</td><td>' +
          minutes(t.courts) +
          '</td><td>' +
          minutes(t.combat) +
          '</td><td>' +
          t.deaths +
          '</td></tr>'
        : '',
    )
    .join('')
  return (
    '<details class="pace"><summary>Journey time　·　' +
    elapsed(d.played) +
    '</summary><p>Counts only active play through the last seal. Pauses, hidden tabs and inactivity over 30 seconds are excluded. Combat is counted separately.</p><table><thead><tr><th>Chapter</th><th>Road</th><th>Courts</th><th>Combat</th><th>Falls</th></tr></thead><tbody>' +
    rows +
    '</tbody></table>' +
    (d.times.length
      ? '<button data-act="pace">Save journey times · CSV</button>'
      : '<p>Start travelling to record the first chapter.</p>') +
    '</details>'
  )
}

// Deliberately omit account information, save contents and exact timestamps.
// Only report observed seconds. The CSV contains no duration projections.
export function paceReport(d) {
  const headings = ['chapter', 'seal_cleared', 'surface_s', 'district_s', 'combat_s', 'falls', 'active_s']
  const rows = d.times.flatMap((t, i) => {
    if (!t || !chapters[i]) return []
    const times = [t.road, t.courts, t.combat]
    return [
      [
        chapters[i][0],
        i < d.chapter,
        ...times.map((n) => n.toFixed(2)),
        t.deaths,
        (t.road + t.courts + t.combat).toFixed(2),
      ],
    ]
  })
  return [headings, ...rows].map((r) => r.join(',')).join('\r\n') + '\r\n'
}

export function downloadPace(d) {
  if (!d.longRoad || !d.times.length) return
  const a = document.createElement('a')
  const url = URL.createObjectURL(new Blob([paceReport(d)], { type: 'text/csv;charset=utf-8' }))
  a.href = url
  a.download = 'Orun-0.13-journey-' + d.chapter + '-seals.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 30000)
}
