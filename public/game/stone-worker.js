// Decode a row group at a time. The raw 112 MiB response never needs a
// second full-size ArrayBuffer, even while switching between settlements.
const N = 4096
async function decode(reader, cap) {
  if (![1024, 2048, 4096].includes(cap)) throw Error('Unknown resolution')
  const step = N / cap,
    area = step * step
  let chunk,
    offset = 0
  async function fill(rows) {
    let n = 0
    while (n < rows.length) {
      if (!chunk || offset === chunk.length) {
        const block = await reader.read()
        if (block.done) throw Error('Truncated stonework')
        chunk = block.value
        offset = 0
      }
      const count = Math.min(rows.length - n, chunk.length - offset)
      rows.set(chunk.subarray(offset, offset + count), n)
      n += count
      offset += count
    }
  }
  async function plane(channels) {
    const output = new Uint8Array(cap * cap * 4)
    const rows = new Uint8Array(N * step * channels)
    for (let y = 0; y < cap; y++) {
      await fill(rows)
      if (channels === 4 && step === 1) {
        output.set(rows, y * cap * 4)
        continue
      }
      for (let x = 0; x < cap; x++) {
        let r = 0,
          g = 0,
          b = 0,
          a = 0
        for (let v = 0; v < step; v++)
          for (let u = 0; u < step; u++) {
            const k = (v * N + x * step + u) * channels
            r += rows[k]
            g += rows[k + 1]
            b += rows[k + 2]
            if (channels === 4) a += rows[k + 3]
          }
        const i = (y * cap + x) * 4
        output[i] = r / area
        output[i + 1] = g / area
        output[i + 2] = b / area
        output[i + 3] = channels === 4 ? a / area : 255
      }
    }
    return output
  }
  const color = await plane(3),
    detail = await plane(4)
  if (offset !== chunk.length || !(await reader.read()).done) throw Error('Unexpected stonework size')
  self.postMessage({ color, detail }, [color.buffer, detail.buffer])
}
self.onmessage = async ({ data: { id, cap } }) => {
  try {
    const res = await fetch('../assets/stonework/' + id + '.stone', { cache: 'no-store' })
    if (!res.ok) throw Error('Read failed')
    await decode(res.body.getReader(), cap)
  } catch (e) {
    self.postMessage({ error: e.message })
  }
}
