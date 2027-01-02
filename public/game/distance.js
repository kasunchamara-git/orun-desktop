import * as T from 'three'

// Reuse the GLB attributes, UVs, transforms and material. Only triangle indices
// change with distance. A missing sidecar leaves the original draw intact.
const levels = new WeakMap()
export const distanceMesh = (geometry) => levels.get(geometry)
export function addDistanceMeshes(parts, data, near) {
  const indices = new Uint16Array(data)
  let offset = 0
  const prepared = []
  for (const { geo } of parts) {
    const count = indices[offset++]
    const reduced = indices.subarray(offset, offset + count)
    if (
      !count ||
      count % 3 ||
      reduced.length !== count ||
      reduced.some((i) => i >= geo.attributes.position.count)
    )
      throw Error('Incompatible distance mesh')
    offset += count
    const far = new T.BufferGeometry()
    for (const [name, attribute] of Object.entries(geo.attributes)) far.setAttribute(name, attribute)
    far.setIndex(new T.BufferAttribute(reduced, 1))
    prepared.push([geo, { far, near }])
  }
  if (offset !== indices.length) throw Error('Unexpected primitive count')
  for (const [geometry, level] of prepared) levels.set(geometry, level)
}
