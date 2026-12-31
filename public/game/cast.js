// Each role keeps a stock body available if its independent file is absent.
export const fallbackRoles = {
  Anji: 'Nila',
  Varuk: 'Vey',
  Dara: 'Vey',
  Widow: 'Thorn',
  Irav: 'Rahu',
  Ila: 'Tavi',
  Knight: 'Vey',
  Nyra: 'Nila',
  Behemoth: 'Thorn',
  Krovath: 'Thorn',
  Rhaum: 'Rahu',
}
export const storyCast = ['Vey', 'Rahu', 'Nila', 'Thorn', 'Dara', 'Widow', 'Irav', 'Vey', 'Storm', 'Sova']
export const hunts = [
  'Behemoth',
  'Rhaum',
  'Krovath',
  'Thorn',
  'Behemoth',
  'Krovath',
  'Rhaum',
  'Thorn',
  'Krovath',
  'Rhaum',
]
export const unarmed = new Set([
  'Anji',
  'Varuk',
  'Ila',
  'Tavi',
  'Behemoth',
  'Krovath',
  'Rhaum',
  'Thorn',
  'Storm',
  'Rahu',
])
const patrols = {
  0: ['Nila', 'Reed assassin'],
  1: ['Knight', 'Bronze guard'],
  2: ['Nyra', 'Silk stalker'],
  3: ['Knight', 'Bell warden'],
  7: ['Behemoth', 'Ash behemoth'],
  8: ['Nyra', 'Veiled cutthroat'],
  9: ['Krovath', 'Bloodhorn beast'],
  10: ['Knight', 'Oath guard'],
  12: ['Irav', 'Hollow monk'],
}
export function casting(id, kind, titles) {
  if (id < storyCast.length) return { model: storyCast[id], name: titles[id] }
  const [model, name] = patrols[kind]
  return { model, name }
}
export function sideRole(q, k) {
  if (q.type === 'hunt') return hunts[q.id / 2]
  if (q.type === 'duel') return q.id % 8 === 3 ? 'Nyra' : 'Knight'
  return ['Knight', 'Nila', 'Nyra'][k]
}
