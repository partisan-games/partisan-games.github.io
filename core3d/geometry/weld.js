import { BufferAttribute, BufferGeometry } from 'three'

/**
 * `geometry` with an index and each of its vertices kept once: a file that lists every triangle's corners apart has the
 * graphics card move each corner by its bones anew, though most are the same vertex. Only vertices equal in all their
 * data are joined, so it looks the same; its groups stay. Null when it has an index, morphs or no equal vertices.
 */
export default function weld(geometry) {
  const attributes = Object.values(geometry.attributes)
  if (geometry.index || Object.keys(geometry.morphAttributes).length ||
    attributes.some(({ isInterleavedBufferAttribute }) => isInterleavedBufferAttribute)) return null
  const { count } = geometry.attributes.position
  // the bytes of each vertex, compared as whole numbers
  const parts = attributes.map(({ array, itemSize }) => {
    const bytes = itemSize * array.BYTES_PER_ELEMENT
    const words = bytes % 4 || array.byteOffset % 4 ? null : new Uint32Array(array.buffer, array.byteOffset, count * bytes / 4)
    return words ? { words, size: bytes / 4 } : { words: array, size: itemSize }
  })
  // an open table of the first vertex of each kind, at least half of it empty
  const slots = new Int32Array(2 ** Math.ceil(Math.log2(count * 2 + 1))).fill(-1), mask = slots.length - 1
  const index = new Uint32Array(count), kept = []
  const same = (a, b) => parts.every(({ words, size }) => {
    for (let k = 0; k < size; k++) if (words[a * size + k] !== words[b * size + k]) return false
    return true
  })
  for (let i = 0; i < count; i++) {
    let hash = 0
    for (const { words, size } of parts)
      for (let k = i * size; k < (i + 1) * size; k++) hash = Math.imul(hash ^ words[k], 0x5bd1e995) + (hash >>> 15) | 0
    let slot = (hash ^ hash >>> 13) & mask
    while (slots[slot] >= 0 && !same(kept[slots[slot]], i)) slot = slot + 1 & mask
    if (slots[slot] < 0) {
      slots[slot] = kept.length
      kept.push(i)
    }
    index[i] = slots[slot]
  }
  if (kept.length === count) return null
  const welded = new BufferGeometry()
  welded.name = geometry.name
  welded.userData = geometry.userData
  welded.boundingBox = geometry.boundingBox?.clone() ?? null
  welded.boundingSphere = geometry.boundingSphere?.clone() ?? null
  for (const [name, { array, itemSize, normalized }] of Object.entries(geometry.attributes)) {
    const values = new array.constructor(kept.length * itemSize)
    kept.forEach((from, to) => {
      for (let k = 0; k < itemSize; k++) values[to * itemSize + k] = array[from * itemSize + k]
    })
    welded.setAttribute(name, new BufferAttribute(values, itemSize, normalized))
  }
  welded.setIndex(new BufferAttribute(kept.length > 65535 ? index : Uint16Array.from(index), 1))
  for (const { start, count: length, materialIndex } of geometry.groups) welded.addGroup(start, length, materialIndex)
  welded.setDrawRange(geometry.drawRange.start, geometry.drawRange.count)
  return welded
}
