import { downloadPace } from './playtime.js'
import { ledger, ledgerMap, testimony } from './ledger-ui.js'
import { epilogue } from './depositions.js'
import { elapsed, actOf, span } from './inquest.js'
import { skillPanel, study, learned } from './discipline.js'
import { daysLeft, districtAt, litRegion, prepare, endings } from './covenants.js'
import { regionalPanel, veil, witnesses, loadouts } from './atlas.js'
import { channels, bend } from './estuary.js'
import { panel, Calibrator } from './calibrator.js'
import { charms, skills, edges } from './edges.js'
import { arts } from './arts.js'
import { V, dist, delta, angle, store, clamp } from './core.js'
import { weapons, stats } from './weapon.js'
import { prices, resources } from './progression.js'
import { pages, presets, defaults, defaultKeys, controls, keyName } from './settings.js'
const $ = (id) => document.getElementById(id)
const btn = (text, action, cls = '', disabled = false) =>
  `<button data-act="${action}" class="${cls}" ${disabled ? 'disabled' : ''}>${text}</button>`
const bar = (id, x) => ($(id).style.transform = 'scaleX(' + clamp(x, 0, 1) + ')')
const tabs = ['Journal', 'Map', 'Arsenal', 'Skills', 'Wardrobe', ...Object.keys(pages)]
const mouse = ['LMB　Swift chain', 'RMB　Deflect / guard', 'MMB　Surge / finish', 'Wheel　Change weapon']
const num = (n) => String(n).padStart(2, '0')
export class UI {
  constructor(g) {
    this.g = g
    this.openedFromHome = true
    this.listening = null
    const root = $('content')
    root.addEventListener('click', (e) => {
      const a = e.target.closest('button')?.dataset.act
      if (!a) return
      g.sound.unlock()
      g.sound.fx('brush')
      this.activate(a)
    })
    root.addEventListener('mouseover', (e) => {
      if (e.target.closest('button,select,input')) g.sound.fx('tick')
    })
    root.addEventListener('input', (e) => this.input(e.target))
    document.querySelector('.fireflies').innerHTML = Array.from(
      { length: 54 },
      (_, i) =>
        `<i style="left:${(i * 49) % 101}%;top:${45 + ((i * 23) % 64)}%;animation-delay:-${(i * 1.35) % 8}s"></i>`,
    ).join('')
  }
  input(el) {
    const k = el.dataset.option
    if (!k) return
    const g = this.g,
      s = g.cfg
    s[k] = el.type === 'checkbox' ? el.checked : +el.value
    if (el.type === 'range') el.nextElementSibling.textContent = s[k] + '%'
    if (k === 'preset' && s.preset !== 5) {
      Object.assign(s, presets[s.preset])
      this.draw()
    } else if (k in presets[0]) {
      s.preset = 5
      document.querySelector('[data-option=preset]').value = 5
    }
    g.apply()
  }
  activate(action) {
    const g = this.g,
      j = g.j,
      c = g.combat,
      [id, n] = action.split(':')
    if (tabs.includes(id)) {
      g.open(id)
      return
    }
    switch (id) {
      case 'pace':
        downloadPace(j.data)
        break
      case 'district':
        if (!g.run.active && actOf(+n) <= j.seal && j.locations[+n]) {
          j.mark(j.locations[+n], g.pr.data.sites[+n][2])
          g.course = []
          g.resume()
        }
        break
      case 'withdraw':
        if (g.run.active) g.run.exit()
        break
      case 'tone':
        g.run.input(+n)
        break
      case 'give':
        g.run.entrust(+n)
        break
      case 'continue':
        g.begin()
        break
      case 'start':
        g.open('Difficulty')
        break
      case 'trial':
        g.begin(true)
        break
      case 'level':
        j.newGame(+n, true)
        j.data.approach = true
        j.save()
        g.world.restart()
        g.open('Prologue')
        break
      case 'back':
        g.resume()
        break
      case 'home':
        g.home()
        break
      case 'retry':
        g.begin(g.trial)
        break
      case 'bind':
        this.listening = n
        this.draw(true)
        break
      case 'defaults':
        g.cfg = { ...defaults }
        g.input.keys = { ...defaultKeys }
        store('keys', g.input.keys)
        g.apply()
        this.draw()
        break
      case 'study':
        if (study(g, n)) g.sound.fx('bell')
        this.draw(true)
        break
      case 'train':
        j.train(n)
        this.draw(true)
        break
      case 'region':
        this.region = +n
        this.draw(true)
        break
      case 'witness': {
        const q = j.stories[+n]
        j.mark(q.pos, q.title)
        g.course = []
        g.resume()
        break
      }
      case 'school':
        prepare(g, +n)
        this.draw(true)
        break
      case 'relic': {
        const d = j.data,
          i = +n
        if (!d.forged.includes(i) || g.trial || c.engaged || c.downed || c.move) return
        if (d.variants.includes(i)) d.variants.splice(d.variants.indexOf(i), 1)
        else d.variants.push(i)
        if (d.weapon === i) g.hero.equip(i, d.levels[i])
        j.save()
        this.draw(true)
        break
      }
      case 'meds':
        c.meds.reverse()
        j.data.medicines.reverse()
        j.save()
        this.draw(true)
        break
      case 'charm': {
        const d = j.data
        if (d.charms.includes(+n)) d.charms = d.charms.filter((v) => v !== +n)
        else if (d.earned.includes(+n) && d.charms.length < d.slots) d.charms.push(+n)
        j.save()
        this.draw(true)
        break
      }
      case 'edge': {
        const i = +n % 2,
          k = Math.floor(+n / 2),
          a = j.data.edges
        if (a[1 - i] === k) a[1 - i] = a[i]
        a[i] = k
        j.save()
        this.draw(true)
        break
      }
      case 'upgrade':
        if (j.upgrade(+n)) {
          g.sound.fx('bell')
          if (j.data.weapon === +n) g.hero.equip(+n, j.data.levels[+n])
          this.draw(true)
        }
        break
      case 'equip':
        c.switchWeapon(+n)
        this.draw(true)
        break
      case 'clear':
        j.mark(null, '')
        this.draw()
        break
      case 'lower':
        g.under.pin(+n)
        g.resume()
        break
      case 'shaft': {
        const s = g.world.shafts[+n]
        j.mark(s.pos, 'Rainworks · ' + s.name)
        g.resume()
        break
      }
      case 'warp':
        g.warp(+n)
        break
      case 'help':
        g.passages.pin(+n)
        g.resume()
        break
      case 'mark': {
        const q = j.quests[+n]
        j.mark(q.clue && !j.data.traced.includes(q.id) ? q.clue : q.pos, q.name)
        g.resume()
        break
      }
      case 'boon':
        j.data.boons.push(+n)
        c.hp = c.maxHP
        if (+n === 1) c.essence = Math.min(100, c.essence + 30)
        j.save()
        g.open('Passage')
        break
      case 'end':
        if (g.menu !== 'Choice' || !endings(j.data).some((v) => v.id === n && v.open)) return
        j.data.ending = n
        if (!j.data.ends.includes(n)) j.data.ends.push(n)
        j.save()
        g.open('Dawn')
        break
      case 'story':
        g.open('How')
        break
    }
  }
  card(title, subtitle, body, actions) {
    return `<section class="card"><div class="brand">${subtitle}</div><h2>${title}</h2>${body}${actions}</section>`
  }
  draw(preserve = false) {
    const g = this.g,
      j = g.j,
      d = j.data,
      mode = g.menu,
      root = $('content')
    g.calibrator?.dispose()
    g.calibrator = null
    const offset = preserve ? root.querySelector('.scroll')?.scrollTop || 0 : 0
    $('hud').hidden = !!mode
    $('menu').hidden = !mode
    $('menu').className = mode === 'Home' ? 'home' : ''
    $('world').classList.toggle('blurred', !!mode && mode !== 'Home')
    if (!mode) {
      root.innerHTML = ''
      return
    }
    if (!preserve) this.listening = null
    const back = btn('Return', 'back'),
      resume = btn('Return to the road', 'back', 'primary')
    let html = ''
    switch (mode) {
      case 'Resonance':
        html = this.card(
          g.run.task.kind === 'valve' ? 'The water lock' : 'The bronze chimes',
          g.run.title,
          g.run.puzzle(btn),
          back,
        )
        break
      case 'Testimony':
        html = this.card('A name restored', g.run.title, testimony(g.run, btn), back)
        break
      case 'Home':
        html = `<div class="logo"><span class="seal">雨</span><div class="brand">ORUN　 /　 THE HUNDRED NAMES　 ·　 0.13</div></div>
      <h1>The Debt<br><i>of Rain</i></h1><p>Every storm costs a memory.</p><div class="actions">
      ${d.active ? btn(d.ending ? 'Roam the province' : 'Continue　 /　' + num(Math.min(10, d.chapter + 1)) + ' <span>◆</span>', 'continue', 'primary wide') : ''}
      ${btn(d.active ? 'New journey' : 'Begin the journey <span>◆</span>', 'start', d.active ? 'wide' : 'primary wide')}
      ${btn('Sword school', 'story')}${btn('Settings', 'Graphics')}${d.ends.length ? btn('Endless trial', 'trial', 'wide') : ''}</div>
      <footer>DESKTOP　 /　 WEBGL 2　　 ·　　 ENDINGS　${d.ends.length} / 8</footer>`
        break
      case 'Difficulty':
        html = this.card(
          'Choose your oath',
          'THE ROAD NORTH',
          `<p>${d.active ? 'Choosing a new oath replaces this journey. Your endings and record remain.' : 'Ten seals hold the old canals shut. The north road leads to the Crown Sluice.'}</p><p>Recover eight testimonies in each province to face its keeper. Choose which houses inherit the records and their strength.</p>`,
          [
            'Apprentice　 /　 Slower strikes',
            'Keeper　 /　 The intended challenge',
            'Unforgiving　 /　 Severe damage',
          ]
            .map((v, i) => btn(v, 'level:' + i, i === 1 ? 'primary' : ''))
            .join('') + back,
        )
        break
      case 'Prologue':
        html = this.card(
          'A storm for a memory',
          'ACT I　 /　 THE COPPER STEPS',
          `<p>It has rained for the first time in seven years. This morning a potter forgot how to make a cup. The bells have taken another payment.</p><p>“I hid the stolen skills in my weaving, Kesara. Hold the steps until morning. Whatever you hear, do not pull me up.”</p><div class="sub">Ila　 /　 Your sister</div><p>Follow the lanterns to the market. Take the bridge or look behind the falls on your left. Past the bell, the jade arrow leads underground. Press ${keyName(g.input.keys.interact)} to take the key on the west bench and free Sen. Stand at the village centre and enter the watch courts. Track the first eight accounts with ${keyName(g.input.keys.journal)}.</p>`,
          btn('Take the road', 'continue', 'primary'),
        )
        break
      case 'How':
        html = this.card(
          'The sword school',
          'COMBAT　 /　 MOUSE & KEYBOARD',
          `<p>Press ${keyName(g.input.keys.skills)} on the road to learn techniques. Spend your two free points on Unbroken thread and Catch the rain to start.</p><p>Chain four left clicks. After landing a cut, click right to break posture or use B. Hold right to guard.</p><p style="color:#79caff">Blue • Tap right just before impact. A perfect deflect breaks posture and carries you behind your attacker.</p><p style="color:#ff8871">Red • Guard fails. Dodge just before impact with Space and a direction.</p><p>Middle click spends 55 Essence on your weapon’s surge. When a guard breaks, get close and middle click for a finisher. Switch weapons to recover Sha-Chi.</p><p>Visit shrines to heal. Black smoke drains Chi. Dodge or swap. Track blue flowers with Mind’s Eye. Open chests with the interaction key and spend materials in the Arsenal.</p>`,
          btn('View all bindings', 'Controls', 'primary') + back,
        )
        break
      case 'Fallen':
        html = this.card(
          'The bell tolls',
          g.trial ? 'ENDLESS TRIAL' : 'A MEMORY LOST',
          `<p>${g.run.active ? 'Resume from the last completed court. Fallen guards stay dead.' : g.trial ? 'Keepers defeated　' + g.trialCount : 'Return to your last shrine. Defeated enemies and collected items stay recorded.'}</p>`,
          btn('Try again', 'retry', 'primary') + btn('Title screen', 'home'),
        )
        break
      case 'Boon':
        html = this.card(
          'Keep one memory',
          'OATH FULFILLED',
          '<p>Choose a gift for the remainder of this journey.</p>',
          ['Bronze edge　 +14% attack', 'Deep well　 +30 starting Essence', 'Red thread　 +25 vitality']
            .map((x, i) => btn(x, 'boon:' + i))
            .join(''),
        )
        break
      case 'Passage':
        html = this.card(
          d.chapter === 4 ? 'The river of vows' : 'The key to the lake',
          d.chapter === 4 ? 'ACT II　 /　 THE HALL OF HANDS' : 'ACT III　 /　 THE CROWN SLUICE',
          d.chapter === 4
            ? '<p>A woven thumbprint matches the mark on a broken cup. Ila is saving a village, one gesture at a time. Beyond the river, your teacher guards the last gate.</p>'
            : '<p>Vey cannot tie the cord around his own fingers. You tie it for him. In his palm lies a key. Beneath the water, Ila taps twice, waits, then taps again.</p>',
          resume,
        )
        break
      case 'Choice':
        html = this.card(
          'The last payment',
          'CROWN SLUICE　 /　 ' + daysLeft(d) + ' DAYS',
          '<p>The buried canal can save the valley. The bell demands payment. Ila answers with three knocks. She is ready.</p>',
          endings(d)
            .map((v) =>
              btn(v.open ? v.action : '◇ ' + v.hint, 'end:' + v.id, v.open ? 'primary' : '', !v.open),
            )
            .join(''),
        )
        break
      case 'Dawn': {
        const end = endings(d).find((v) => v.id === d.ending)
        html = this.card(
          end.title,
          'DAWN　 /　 ' + d.ends.length + ' OF 8 ENDINGS',
          '<p>' +
            end.story +
            (d.longRoad ? '</p><p>' + epilogue(d) + '</p><p>Journey time · ' + elapsed(d.played) : '') +
            '</p>' +
            (d.passages.loom === 4
              ? '<p>Sen counts the strokes of a shuttle. Tavi taps the same rhythm against your wrist.</p>'
              : '') +
            (d.passages.boats ? '<p>Two boats bring the first grain of the season upriver.</p>' : '') +
            (d.passages.sluice === 'ward'
              ? '<p>In the ward, a child drinks straight from a running tap.</p>'
              : d.passages.sluice === 'relief'
                ? '<p>The old spillway holds. No-one has to leave the lower streets.</p>'
                : ''),
          resume + btn('Main menu', 'home'),
        )
        break
      }
      default: {
        const items = tabs.filter((x) => !this.openedFromHome || pages[x])
        html = `<section class="panel"><header><span class="seal">雨</span><h2>${mode}</h2><span class="right note">THE DEBT OF RAIN　 /　 ${this.openedFromHome ? 'OPTIONS' : 'PAUSED'}</span></header>
    <nav class="tabs">${items.map((n) => btn(n, n, n === mode ? 'active' : '')).join('')}</nav>
    <div class="scroll">${this.page(mode)}</div>
    <footer>${this.openedFromHome ? btn('Title screen', 'home') : btn('Main menu', 'home')}<span>${j.writable === false ? 'Storage unavailable' : pages[mode] ? 'Changes apply immediately' : 'Orun　 /　 The ten seals'}</span>
    ${pages[mode] ? btn('Reset options', 'defaults') : ''}${btn(this.openedFromHome ? 'Back' : 'Resume', 'back', 'primary')}</footer></section>`
      }
    }
    root.innerHTML = html
    if (!preserve) {
      root.classList.remove('reveal')
      void root.offsetWidth
      root.classList.add('reveal')
    }
    const scroll = root.querySelector('.scroll')
    if (scroll) scroll.scrollTop = offset
    if (mode === 'Wardrobe') g.calibrator = new Calibrator(g)
    if (mode === 'Map' && !g.under.active && !g.run.active) this.map()
  }
  page(mode) {
    const g = this.g,
      j = g.j,
      d = j.data
    if (g.run.active && (mode === 'Map' || mode === 'Journal')) return ledgerMap(g.run, btn)
    if (g.under.active && mode === 'Map') return g.under.mapHTML(btn)
    if (g.under.active && mode === 'Journal') return g.under.journal(btn)
    if (pages[mode]) {
      let html = pages[mode]
        .map(([key, label, kind, max]) => {
          const val = g.cfg[key],
            attr = 'data-option="' + key + '" aria-label="' + label + '"'
          let field
          if (Array.isArray(kind))
            field = `<select ${attr}>${kind
              .map((text, i) => {
                const v = max?.[i] ?? i
                return `<option value="${v}" ${val === v ? 'selected' : ''}>${text}</option>`
              })
              .join('')}</select>`
          else if (kind !== undefined)
            field = `<div><input type="range" ${attr} min="${kind}" max="${max}" value="${val}"><output>${val}%</output></div>`
          else field = `<input ${attr} type="checkbox" ${val ? 'checked' : ''}>`
          return '<label class="row">' + label + field + '</label>'
        })
        .join('')
      if (mode === 'Controls') {
        html +=
          '<div class="sub">Mouse　 /　 Combat styles</div><div class="keys">' +
          mouse.map((x) => '<div class="row">' + x + '</div>').join('') +
          '</div><div class="sub">Keyboard　 /　 Choose a binding, then press a new key. Conflicts swap.</div>'
        html +=
          '<div class="keys">' +
          Object.keys(defaultKeys)
            .map(
              (k, i) =>
                '<div class="row">' +
                controls[i] +
                btn(
                  this.listening === k ? 'Press key…' : keyName(g.input.keys[k]),
                  'bind:' + k,
                  this.listening === k ? 'active' : '',
                ) +
                '</div>',
            )
            .join('') +
          '</div>'
      }
      return html
    }
    if (mode === 'Skills') return skillPanel(g, btn)
    if (mode === 'Wardrobe') return panel
    if (mode === 'Arsenal') {
      return (
        loadouts(g, btn) +
        '<div class="sub">' +
        resources.map((n, i) => d.bag[i] + ' ' + n).join('　　 ') +
        '</div><div class="grid">' +
        weapons
          .map((weapon, i) => {
            const tier = d.levels[i],
              s = stats(i, tier),
              p = prices[tier]
            return `<div class="item"><div class="note" style="color:#${s.color.toString(16).padStart(6, '0')}">TIER ${tier + 1}　/　${s.style}</div>
    <h3>${s.name}</h3><p>Attack ${s.damage}　 Break ${Math.round(s.break * (1 + d.nodes[i] * 0.1))}　 Magic ${Math.round(100 * s.magic)}%</p>
    <div class="sub">${p ? p.map((n, i) => n + ' ' + ['shards', 'amber', 'seals', 'dust'][i]).join(' · ') : 'Fully tempered'}</div>
    ${btn(i === d.weapon ? 'Equipped' : 'Equip', 'equip:' + i, '', i === d.weapon || !!g.combat.move)}
    ${btn('Temper', 'upgrade:' + i, 'primary', !p || p.some((n, k) => d.bag[k] < n) || !!g.combat.move)}<p>${s.burst}　 /　 55 Essence</p><p>${skills[i].map((v, n) => (tier > n ? '◆ ' : '◇ ') + v).join(' · ')}</p></div>`
          })
          .join('') +
        `</div><div class="sub">Training · 2 shards, 2 amber, 1 seal from level 2, dust as marked</div>
 ${['slots', 'capacity', 'potency', 'node0', 'node1', 'node2', 'node3']
   .map((k, i) => {
     const v = i < 3 ? d[k] : d.nodes[i - 3],
       max = i === 0 ? 6 : i < 3 ? 4 : 2
     return btn(
       (['Charm slots', 'Maximum Chi', 'Medicine strength'][i] || weapons[i - 3].name + ' +10% break') +
         ' ' +
         v +
         '/' +
         max +
         (v === max ? '' : ' · ' + (3 + v) + ' dust'),
       'train:' + k,
       '',
       v >= max,
     )
   })
   .join('')}
 <div class="sub">Charms · ${d.charms.length} / ${d.slots}</div>${charms.map((x, i) => btn(x, 'charm:' + i, d.charms.includes(i) ? 'active' : '', !d.earned.includes(i))).join('')}
 <div class="sub">Phantom Edges · Equip either slot</div>
 ${edges.map((x, k) => '<div class="row">' + x + '<div>' + [0, 1].map((i) => btn('Slot ' + (i + 1), 'edge:' + (2 * k + i), d.edges[i] === k ? 'active' : '')).join('') + '</div></div>').join('')}
 ${btn('Swap medicines · ' + d.medicines.map((i) => (i ? 'Warm Lotus' : 'Rain-Dew')).join(' / '), 'meds')}
 <p>Rest at a shrine to recover six Sparks and three doses in each slot. Executions restore one Spark.</p>`
      )
    }
    if (mode === 'Map')
      return (
        regionalPanel(g, this.region, btn) +
        `<div class="mapgrid"><canvas id="atlas" width="940" height="940"></canvas><div><div class="sub">10 × 10 km　 /　 North up</div><h3 id="site">${g.area}</h3><p id="history">Hover over a landmark for its name. Click to pin a destination. Select a lit shrine to travel for one pass. Discover bells and records for two passes each. Open a sealed cache for one.</p><p>Orange rings　Testimony<br>Pale rings　Hands of Orun<br>Gold rings　Memories<br>Red dots　Patrols<br>Jade diamonds　Shrines<br>White arrow　Kesara<br>Amber peaks　Summits ${d.summits.length}/100</p><div id="routeHint" class="sub">${j.pin ? 'Pinned　' + j.pinTitle : 'Target　' + j.objective}</div>${btn('Clear pin', 'clear')}<div id="warp"></div><p>Use ${keyName(g.input.keys.wind)} to follow roads outside combat. Cross wild ground by hand.</p></div></div>`
      )
    const count = d.kills.filter((i) => i >= 10 && i < 60).length
    return `<div class="sub">SEALS ${d.chapter}/10　 ·　 PATROLS ${count}/50　 ·　 SHRINES ${d.shrines.length}/30　 ·　 PLACES ${d.visited.length}/100</div>
  <h3>${g.trial ? 'Endless trial' : j.objective}</h3><p>${j.seal < 10 ? j.pr.legend.lore[j.seal] : 'The canals run again. Search for the last memories.'}</p>
  ${g.trial ? '' : ledger(g, btn)}
  ${g.trial ? '' : witnesses(g, btn)}
  ${g.under.journal(btn)}
  <div class="sub">Hands of Orun　 /　 ${g.passages.list().filter((q) => q.done).length} of 5</div>
  <div class="grid">${g.passages
    .list()
    .map(
      (q) =>
        `<div class="item story"><div class="note">${q.area}　·　${Math.round(dist(g.hero.pos, q.pos))} m</div><h3>${q.name}</h3><p>${q.story}</p><p class="benefit">${q.reward}</p><p>${q.label}</p>${q.done ? 'Complete' : btn('Track story', 'help:' + q.i, '', g.trial)}</div>`,
    )
    .join('')}</div>
  <div class="sub">Field school</div><p>After a perfect deflect or Ghost-Step, press Swift to circle and cut. Steer with the left and right movement keys. Hit with a heel kick, then press Leap for a vaulting cut. Strike again in the air to dive. Outside combat, sprint into a slide and leap to cross the street.</p>
  <div class="sub">Side missions　 /　 ${d.missions.length} of 20　 ·　 Treasures ${d.treasures.length}/30</div><div class="grid">
  ${j.quests
    .map((q, i) => ({ ...q, i }))
    .filter((q) => q.type !== 'chest' || q.gate != null)
    .sort((a, b) => dist(a.pos, g.hero.pos) - dist(b.pos, g.hero.pos))
    .map(
      (q) =>
        `<div class="item"><div class="note">${{ hunt: 'Monster hunt', duel: 'Swordmaster', ambush: 'Cursed shrine', chest: 'Relic vault' }[q.type]} · ${Math.round(dist(q.pos, g.hero.pos))} m</div><h3>${q.name}</h3>
<p>${q.type === 'hunt' ? (d.traced.includes(q.id) ? 'Follow the blue scent. Slay the beast.' : 'The rain smells of ash. Use Mind’s Eye at the roadside clue.') : q.type === 'ambush' ? 'Each toll calls the drowned. Wave ' + (1 + (d.waves[q.id] || 0)) + '/3' : q.type === 'duel' ? 'A former collector guards the last lesson. Challenge them alone.' : 'The old lock remembers its maker. ' + (d.open.includes(q.id) ? 'Open the coffer.' : 'Use ' + edges[q.gate])}</p>
<p>Charm · ${charms[(q.type === 'chest' ? q.id : q.id + 1) % 6]} · Dust</p>
${(q.type === 'chest' ? d.treasures : d.missions).includes(q.id) ? 'Complete' : btn('Track mission', 'mark:' + q.i, '', g.trial)}</div>`,
    )
    .join('')}</div>
  <div class="sub">Recovered memories　 /　 ${d.memories.length} of 20</div>${d.memories.map((i) => '<h3>' + j.pr.legend.find_names[i] + '</h3><p>' + j.pr.legend.fragments[i] + '</p>').join('')}`
  }
  map() {
    const g = this.g,
      j = g.j,
      d = j.data,
      c = $('atlas'),
      ctx = c.getContext('2d'),
      f = 940 / 10000
    const screen = (v) => 470 + v * f
    const draw = () => {
      ctx.fillStyle = '#142c30'
      ctx.fillRect(0, 0, 940, 940)
      ctx.fillStyle = '#486b76'
      ctx.fillRect(0, 466, 940, 8)
      ctx.lineWidth = 1
      ctx.strokeStyle = '#ffffff19'
      for (let i = 0; i < 10; i++) for (let k = 0; k < 10; k++) ctx.strokeRect(i * 94, k * 94, 94, 94)
      ctx.strokeStyle = '#417d86'
      ctx.lineWidth = 2
      for (const base of channels) {
        ctx.beginPath()
        for (let x = -5000; x <= 5000; x += 20) ctx.lineTo(screen(x), screen(bend(x, base)))
        ctx.stroke()
      }
      ctx.strokeStyle = '#aa8e5d'
      ctx.lineWidth = 2
      for (const [a, b] of j.pr.edges) {
        ctx.beginPath()
        ctx.moveTo(screen(a.p.x), screen(a.p.z))
        ctx.lineTo(screen(b.p.x), screen(b.p.z))
        ctx.stroke()
      }
      const dot = (p, color, r, shape = 'dot') => {
        ctx.save()
        ctx.translate(screen(p.x), screen(p.z))
        ctx.fillStyle = color
        ctx.strokeStyle = color
        ctx.beginPath()
        if (shape === 'diamond') {
          ctx.rotate(Math.PI / 4)
          ctx.fillRect(-r, -r, 2 * r, 2 * r)
        } else if (shape === 'arrow') {
          ctx.rotate(-g.yaw)
          ctx.moveTo(0, 13)
          ctx.lineTo(-10, -11)
          ctx.lineTo(0, -6)
          ctx.lineTo(10, -11)
          ctx.fill()
        } else {
          ctx.arc(0, 0, r, 0, Math.PI * 2)
          shape === 'ring' ? ctx.stroke() : ctx.fill()
        }
        ctx.restore()
      }
      j.pr.hills.forEach((h) => dot(h, d.summits.includes(h.id) ? '#6d9877' : '#dba558', 3, 'diamond'))
      j.locations.forEach((p, i) => dot(p, d.visited.includes(i) ? '#ffe9b3' : '#a7a08e', 5))
      j.shrines.forEach((p, i) => dot(p, d.shrines.includes(i) ? '#53ffee' : '#428c90', 7, 'diamond'))
      j.memories.forEach((p, i) => {
        if (!d.memories.includes(i)) dot(p, '#ffc672', 9, 'ring')
      })
      j.enemies.forEach((e) => {
        if (!d.kills.includes(e.id) && (!e.story || (e.id === j.seal && j.outstanding < 0)))
          dot(e.pos, e.story ? '#ffad53' : '#ff5632', e.story ? 16 : 4, e.story ? 'ring' : 'dot')
      })
      for (const q of g.passages.list()) if (!q.done) dot(q.pos, '#e9ecff', 11, 'ring')
      veil(ctx, j, screen, dot)
      if (d.longRoad)
        j.locations.forEach((p, i) => {
          if (actOf(i) === d.chapter && d.testimony[i] == null) dot(p, '#f4a566', 10, 'ring')
        })
      if (j.pin) dot(j.pin, '#fff', 18, 'ring')
      dot(g.hero.pos, 'white', 9, 'arrow')
    }
    const select = (e, click = false) => {
      const rect = c.getBoundingClientRect(),
        x = 10000 * ((e.clientX - rect.left) / rect.width - 0.5),
        z = 10000 * ((e.clientY - rect.top) / rect.height - 0.5),
        p = V(x, 0, z)
      const i = j.locations.findIndex((b) => dist(b, p) < 210),
        s = j.shrines.findIndex((b) => dist(b, p) < 132)
      if (!litRegion(j, districtAt(z).id) && s < 0) {
        $('site').textContent = 'Uncharted'
        $('history').textContent = 'Approach a jade bell to reveal this district.'
        return
      }
      const hill = j.pr.hills.find(
        (h) =>
          dist(h, p) < 48 &&
          (i < 0 || dist(h, p) < dist(j.locations[i], p)) &&
          (s < 0 || dist(h, p) < dist(j.shrines[s], p)),
      )
      const label = hill ? hill.name + ' · Summit' : i < 0 ? 'Wild ground' : j.pr.data.sites[i][2]
      $('site').textContent = label
      $('history').textContent =
        i >= 0 && d.visited.includes(i) ? j.pr.legend.notes[i] : 'Explore the area to uncover its history.'
      if (click && !g.trial) {
        j.mark(
          hill
            ? j.pr.point(hill.x, hill.z)
            : s >= 0
              ? j.shrines[s]
              : i >= 0
                ? j.locations[i]
                : j.pr.point(x, z),
          label,
        )
        $('routeHint').textContent = 'Pinned　' + label
        $('warp').innerHTML =
          !hill && s >= 0 && d.shrines.includes(s)
            ? btn('Travel · 1 pass', 'warp:' + s, 'primary', g.combat.engaged || !d.passes)
            : ''
        draw()
      }
    }
    c.onmousemove = (e) => select(e)
    c.onclick = (e) => select(e, true)
    draw()
  }
  update() {
    const { g } = this,
      c = g.combat,
      h = g.hero,
      d = g.j.data,
      f = c.focus,
      j = g.j
    const kn = (k) => keyName(g.input.keys[k])
    bar('hp', c.hp / c.maxHP)
    bar('chi', c.guard / c.maxGuard)
    bar('essence', c.essence * 0.01)
    $('hpText').textContent = Math.ceil(c.hp) + ' / ' + c.maxHP
    $('meters').textContent = 'SHA-CHI ' + Math.floor(c.guard) + '   /   ESSENCE ' + Math.floor(c.essence)
    $('schoolCue').textContent = [
      c.reed && learned(c, 'sluice') ? kn('breaker') + ' · Reversal' : '',
      c.pursuit ? kn('mouseSwift') + ' · Chase' : '',
      c.freeEdge ? 'Free Edge ' + c.freeEdge.toFixed(1) + 's' : '',
      !d.lessons.length && !g.trial && !c.engaged ? kn('skills') + ' · Learn a skill' : '',
    ]
      .filter(Boolean)
      .join('　')
    $('hud').classList.toggle(
      'roaming',
      !c.engaged && !f && !g.trial && !c.shield && !c.move && !c.eye && !g.run.active,
    )
    $('north').hidden = !!f
    $('place').textContent = g.area
    const under = g.under.active,
      goal = g.run.active ? g.run.guidePos : under ? g.under.marker : j.goal
    $('distance').textContent =
      Math.round(
        g.run.active
          ? dist(h.pos, g.run.marker) + Math.max(0, g.run.routeLength - span)
          : dist(h.pos, under ? g.under.goal.pos : goal),
      ) + ' m'
    $('needle').style.transform = 'rotate(' + -delta(angle(h.pos, goal) - g.yaw) + 'rad)'
    $('tracker').innerHTML =
      `<small>${g.trial ? 'TRIAL　' + g.trialCount : 'SEALS　' + num(d.chapter) + ' / 10 · ' + daysLeft(d) + ' DAYS'}</small>${g.trial ? 'Survive' : j.objective}<em>${kn('journal')}　Journal　　 ${kn('map')}　Map　　 ${kn('arsenal')}　Arsenal</em>`
    if (under)
      $('tracker').innerHTML =
        `<small>RAINWORKS　 ${g.under.done.length} / 4</small>${g.under.title}<em>${kn('map')}　Map　　 ${kn('wind')}　Follow route</em>`
    if (g.run.active)
      $('tracker').innerHTML =
        '<small>TESTIMONY　' +
        Math.min(10, g.run.record.step + 1) +
        ' / 10</small>' +
        g.run.objective +
        '<em>' +
        kn('map') +
        '　Map　　 ' +
        kn('wind') +
        '　Follow route</em>'
    const q = g.run.active || under || h.pos.z > 4656 ? null : g.passages.local
    const objective = $('passage')
    objective.hidden = !q || q.done || c.engaged || g.trial
    if (!objective.hidden) {
      const lag = q.i === 0 && d.passages.loom === 3 && dist(h.pos, g.passages.resident.pos) > 11
      const point = lag ? g.passages.resident.pos : q.pos
      const distance = Math.round(dist(point, h.pos))
      objective.innerHTML =
        '<small>' + q.name + '　·　' + distance + ' m</small><b>' + (lag ? 'Return to Sen' : q.label) + '</b>'
      const tag = $('waymark')
      const v = point
        .clone()
        .add(V(0, q.i === 0 && d.passages.loom === 1 ? 2.56 : 2.14, 0))
        .project(g.cam)
      tag.hidden =
        distance < 3 || distance > 53 || v.z > 1 || v.z < -1 || Math.abs(v.x) > 0.93 || Math.abs(v.y) > 0.68
      tag.style.left = 50 * (1 + v.x) + '%'
      tag.style.top = 50 * (1 - v.y) + '%'
      tag.textContent = distance + ' m'
    } else $('waymark').hidden = true
    $('foe').hidden = !f
    $('focus').hidden = !c.lock
    if (f) {
      $('enemyName').textContent =
        f.rec.name +
        (f.armored ? ' · SHIELD' : '') +
        (f.signature ? ' · ' + f.signature + (f.phase ? ' II' : ' I') : '') +
        ''
      bar('ehp', f.hp / f.hpMax)
      bar('eguard', f.guard / f.maxGuard)
      const warn = f.state === 'tell',
        msg = {
          d: 'DEVOUR · Dodge or swap',
          n: 'CUT　 /　 Guard',
          b: 'BRUTAL　 /　 Deflect',
          r: 'KILLER　 /　 Dodge',
        }
      $('attack').textContent =
        f.state === 'broken' ? 'GUARD BROKEN　 /　 Middle click' : warn ? msg[f.attack] : ''
      $('attack').style.color =
        warn && f.attack === 'd'
          ? '#dbadff'
          : warn && f.attack === 'r'
            ? '#ff7162'
            : warn && f.attack === 'b'
              ? '#62cfff'
              : '#ffdda1'
      if (c.lock) {
        const p = c.lock.pos
          .clone()
          .add(V(0, 1.32, 0))
          .project(g.cam)
        $('focus').style.left = (p.x * 0.5 + 0.5) * 100 + '%'
        $('focus').style.top = (0.5 - p.y * 0.5) * 100 + '%'
        $('focus').hidden = p.z > 1
      }
    }
    $('weaponName').innerHTML =
      '<small>TIER ' +
      (1 + d.levels[d.weapon]) +
      '　 /　 ' +
      (c.infusion > 0 ? 'THUNDERFIRE' : c.weapon.style) +
      '</small>' +
      c.weapon.name
    $('slots').innerHTML = weapons
      .map(
        (_, i) =>
          '<span class="' +
          (d.weapon === i ? 'on' : '') +
          '">' +
          kn(['katana', 'twins', 'odachi', 'spear'][i]) +
          '</span>',
      )
      .join('')
    $('arts').hidden = under
    $('arts').innerHTML =
      d.edges.map((k, i) => `<span><kbd>${kn(i ? 'edgeB' : 'edgeA')}</kbd>${edges[k]}</span>`).join('') +
      arts
        .map(
          ({ name, action }, i) =>
            `<span class="${c.cd[i] > 0 ? 'off' : ''}"><kbd>${c.cd[i] > 0 ? Math.ceil(c.cd[i]) : kn(action)}</kbd>${name}</span>`,
        )
        .join('')
    $('toast').textContent = performance.now() < g.noteEnd ? g.message : ''
    $('prompt').textContent = g.trial
      ? ''
      : c.engaged
        ? c.streak >= 2
          ? c.streak + '　HIT CHAIN'
          : ''
        : g.near
          ? kn('interact') + '　' + g.near.label
          : kn('wind') + (g.course.length ? '　Stop Windstep' : '　Windstep')
    if (under && !g.near)
      $('prompt').textContent = kn('wind') + (g.course.length ? '　Stop' : '　Follow route')
    if (!g.near && !g.trial && !c.engaged && c.atRidge)
      $('prompt').textContent =
        (c.climbing ? 'CLIMBING' : 'Hold ' + kn('step') + ' to climb') +
        '   ·   ' +
        d.summits.length +
        '/100 peaks'
    if (['leap', 'vaultCut'].includes(c.move?.kind))
      $('prompt').textContent = c.move.dive ? 'Diving cut' : kn('mouseSwift') + ' · Diving cut'
    $('fieldKit').innerHTML =
      `<span id="refill" style="--charge:${100 * (1 - c.switchCd / c.refillDuration)}%"></span>${c.switchCd ? c.switchCd.toFixed(1) + 's' : 'SWAP READY'}　 ${'◆'.repeat(c.sparks) + '◇'.repeat(6 - c.sparks)}　${kn('cycleEdge')} Cycle<br>${d.medicines.map((v, i) => kn(i ? 'lotus' : 'dew') + ' ' + (v ? 'Lotus' : 'Dew') + ' ×' + c.meds[i]).join('　')}　${kn('eye')} Eye ${c.eyeCd ? Math.ceil(c.eyeCd) + 's' : '◆'}`
    const context =
      c.chain > 0
        ? 'CHAIN · ' + kn('mouseSpecial') + ' / ' + kn('special') + '  ' + c.chain.toFixed(1)
        : c.move?.kind === 'work'
          ? '◆  ' + Math.min(100, Math.round((100 * c.move.time) / c.move.length)) + '%'
          : c.move?.kind === 'slide'
            ? kn('leap') + ' · Long leap'
            : c.reed > 0 && c.reedTarget && !c.reedTarget.dead && !c.move && !c.execute
              ? kn('mouseSwift') + ' · Returning Reed'
              : c.vault > 0 &&
                  c.vaultTarget &&
                  !c.vaultTarget.dead &&
                  (!c.move || c.move.kind === 'kick') &&
                  !c.execute
                ? kn('leap') + ' · Vaulting cut'
                : c.glint > 0
                  ? 'BLADE FLASH · Swift / Break'
                  : c.execute
                    ? 'EXECUTE · ' + kn('mouseSpecial') + ' / ' + kn('special')
                    : c.crouch && !g.near
                      ? 'STEALTH'
                      : ''
    $('prompt').classList.toggle('signal', !!context)
    if (context) $('prompt').textContent = context
    $('damage').style.opacity = h.flash * 0.54
  }
}
