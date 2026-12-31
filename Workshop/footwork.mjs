// Reduce additional CC0 Quaternius clips to the existing native Orun bind pose.
// Each track is sampled at 15 Hz with hemisphere-corrected unit quaternion keys.
import fs from 'node:fs'
import { Quaternion, Vector3 } from '../public/vendor/three.module.min.js'
const read = (path) => {
  const buf = fs.readFileSync(new URL(path, import.meta.url)),
    n = buf.readUInt32LE(12)
  return [JSON.parse(buf.subarray(20, 20 + n)), buf.subarray(n + 28)]
}
const [rig] = read('../public/assets/models/Kesara.glb')
const clips = []
for (const src of ['motion', 'extra']) {
  const [doc, bin] = read('./deps/' + src + '.glb')
  const arr = (index, n) => {
    const a = doc.accessors[index],
      view = doc.bufferViews[a.bufferView]
    return Array.from({ length: a.count }, (_, i) =>
      Array.from({ length: n }, (_, k) =>
        bin.readFloatLE(
          (view.byteOffset || 0) + (a.byteOffset || 0) + i * (view.byteStride || n * 4) + 4 * k,
        ),
      ),
    )
  }
  for (const a of doc.animations) {
    if (
      ![
        'ClimbUp_1m',
        'Crouch_Fwd_Loop',
        'Crouch_Idle_Loop',
        'NinjaJump_Start',
        'NinjaJump_Land',
        'NinjaJump_Idle_Loop',
        'Slide_Start',
        'Slide_Loop',
        'Slide_Exit',
        'Sword_Regular_A_Rec',
        'Sword_Regular_B_Rec',
        'Melee_Hook_Rec',
      ].includes(a.name)
    )
      continue
    const tracks = []
    for (const { target, sampler } of a.channels) {
      const i = target.node,
        rot = target.path === 'rotation'
      if (!rot && !(target.path === 'translation' && i === 63)) continue
      const joint = rig.nodes[i],
        old = doc.nodes[i]
      if (joint.name !== old.name) throw Error(joint.name)
      const bind = new Quaternion(...(joint.rotation || [])).multiply(
        new Quaternion(...(old.rotation || [])).invert(),
      )
      const shift = new Vector3(...(joint.translation || [])).sub(new Vector3(...(old.translation || [])))
      const { input, output } = a.samplers[sampler]
      const keys = arr(output, rot ? 4 : 3),
        times = arr(input, 1)
      const samples = []
      let last
      for (let k = 0; k < keys.length; k++) {
        const v = rot
          ? new Quaternion(...keys[k]).premultiply(bind).normalize()
          : new Vector3(...keys[k]).add(shift)
        const values = v.toArray()
        if (rot && last && v.dot(last) < 0) {
          values.forEach((x, i) => (values[i] = -x))
          v.fromArray(values)
        }
        last = v
        const t = times[k][0],
          end = k === keys.length - 1
        if (!end && samples.length && t - samples.at(-1)[0] / 1000 < 0.06) continue
        samples.push([Math.round(t * 1000), ...values.map((x) => Math.round(x * 16000))])
      }
      if (samples.every((row) => row.slice(1).every((value, j) => Math.abs(value - samples[0][j + 1]) < 3)))
        samples.splice(1, samples.length - 2)
      const buffer = Buffer.alloc(samples.length * (rot ? 10 : 8))
      samples.flat().forEach((value, i) => buffer.writeInt16LE(value, i * 2))
      tracks.push([joint.name, rot ? 4 : 3, buffer.toString('base64')])
    }
    clips.push([a.name, tracks])
  }
}
fs.writeFileSync(new URL('../public/assets/footwork.json', import.meta.url), JSON.stringify(clips))
