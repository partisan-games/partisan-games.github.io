/** Assign existing lower triangles to the existing flat blue material. No remeshing or UV edits. */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import draco3d from 'draco3dgltf'
import assert from 'node:assert/strict'

// Source directory is assets/images/sources/aircraft/heinkel-he-111-b.
const file = fileURLToPath(new URL('../../../../models/aircraft/heinkel-he-111-b/model.glb', import.meta.url))
const raw = await readFile(file)
const size = raw.readUInt32LE(12)
const data = JSON.parse(raw.subarray(20, 20 + size).toString())
const binary = raw.subarray(28 + size)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
})
const document = await io.read(file)
const body = document.getRoot().listMeshes().find(m => m.getName() === 'Body')
const mesh = data.meshes.find(m => m.name === 'Body')
const flat = data.materials.findIndex(m => m.name === 'material')
assert(flat >= 0)
let length = binary.length
const chunks = [binary]
function accessor(array, source) {
  const pad = (4 - length % 4) % 4
  chunks.push(Buffer.alloc(pad))
  length += pad
  const bytes = Buffer.from(array.buffer, array.byteOffset, array.byteLength)
  const view = data.bufferViews.length
  data.bufferViews.push({ buffer: 0, byteOffset: length, byteLength: bytes.length })
  chunks.push(bytes)
  length += bytes.length
  const entry = structuredClone(source)
  delete entry.extensions
  delete entry.sparse
  entry.bufferView = view
  entry.byteOffset = 0
  entry.count = array.length / ({ SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 }[entry.type])
  data.accessors.push(entry)
  return data.accessors.length - 1
}
let moved = 0
const modifications = []
for (const [pi, decoded] of body.listPrimitives().entries()) {
  const primitive = mesh.primitives[pi]
  if (data.materials[primitive.material]?.name !== 'He111H-3_eng_03') continue
  const position = decoded.getAttribute('POSITION')
  const indices = decoded.getIndices().getArray()
  const lower = [], upper = []
  for (let i = 0; i < indices.length; i += 3) {
    const corners = Array.from(indices.subarray(i, i + 3))
    const [a, b, c] = corners.map(j => position.getElement(j, []))
    const u = b.map((v, j) => v - a[j]), v = c.map((w, j) => w - a[j])
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
    const centre = a.map((value, j) => (value + b[j] + c[j]) / 3)
    // Keep the glazed nose intact. Body is a scene root: +Y up, +Z nose.
    const noseGlass = centre[2] > 400 && Math.abs(centre[0]) < 65
    // Paint only surfaces facing mainly down, leaving the rounded fuselage
    // flanks camouflaged rather than starting blue just below its centreline.
    const down = n[1] < -.65 * Math.hypot(...n) && !noseGlass
    ;(down ? lower : upper).push(...corners)
  }
  assert(lower.length > 1500 && upper.length > 1500)
  assert.equal(lower.length + upper.length, indices.length)
  const attributes = {}
  for (const [semantic, index] of Object.entries(primitive.attributes)) {
    attributes[semantic] = accessor(decoded.getAttribute(semantic).getArray(), data.accessors[index])
  }
  const indexType = indices.constructor
  const make = (list, material) => ({
    attributes, indices: accessor(new indexType(list), data.accessors[primitive.indices]), material,
    ...(primitive.mode === undefined ? {} : { mode: primitive.mode }),
  })
  mesh.primitives[pi] = make(upper, primitive.material)
  mesh.primitives.push(make(lower, flat))
  modifications.push({ pi, decoded, upper, lower })
  moved += lower.length / 3
}
assert(moved > 500)
// Drop the old main Draco payload, now replaced by shared lossless attributes.
const referenced = new Set()
function visit(value, collect) {
  if (!value || typeof value !== 'object') return
  for (const [key, item] of Object.entries(value)) {
    if (key === 'bufferView') collect(value, key, item)
    else if (key !== 'bufferViews') visit(item, collect)
  }
}
visit(data, (_, __, index) => referenced.add(index))
const joined = Buffer.concat(chunks)
const remap = new Map(), views = [], packed = []
let offset = 0
for (const [index, view] of data.bufferViews.entries()) {
  if (!referenced.has(index)) continue
  const pad = (4 - offset % 4) % 4
  packed.push(Buffer.alloc(pad)); offset += pad
  const bytes = joined.subarray(view.byteOffset ?? 0, (view.byteOffset ?? 0) + view.byteLength)
  remap.set(index, views.length)
  views.push({ ...view, byteOffset: offset })
  packed.push(bytes); offset += bytes.length
}
visit(data, (owner, key, index) => { owner[key] = remap.get(index) })
data.bufferViews = views
data.buffers[0].byteLength = offset
const desc = Buffer.from(JSON.stringify(data))
const jsonChunk = Buffer.concat([desc, Buffer.alloc((4 - desc.length % 4) % 4, 32)])
const binChunk = Buffer.concat([...packed, Buffer.alloc((4 - offset % 4) % 4)])
const header = Buffer.alloc(12)
header.write('glTF'); header.writeUInt32LE(2, 4); header.writeUInt32LE(28 + jsonChunk.length + binChunk.length, 8)
const jh = Buffer.alloc(8), bh = Buffer.alloc(8)
jh.writeUInt32LE(jsonChunk.length); jh.write('JSON', 4)
bh.writeUInt32LE(binChunk.length); bh.write('BIN\0', 4)
await writeFile(file, Buffer.concat([header, jh, jsonChunk, bh, binChunk]))
const after = await io.read(file)
const afterBody = after.getRoot().listMeshes().find(m => m.getName() === 'Body')
for (const { pi, decoded, upper, lower } of modifications) {
  const kept = afterBody.listPrimitives()[pi]
  const changed = afterBody.listPrimitives().at(-1)
  assert.deepEqual(Array.from(kept.getIndices().getArray()), upper)
  assert.deepEqual(Array.from(changed.getIndices().getArray()), lower)
  for (const semantic of decoded.listSemantics()) {
    assert.deepEqual(kept.getAttribute(semantic).getArray(), decoded.getAttribute(semantic).getArray())
    assert.deepEqual(changed.getAttribute(semantic).getArray(), decoded.getAttribute(semantic).getArray())
  }
}
const report = { lowerTriangles: moved, colour: [137, 163, 171], existingMaterial: 'material',
  downwardNormalThreshold: .65,
  positionsNormalsUVExactlyPreserved: true, totalTrianglesPreserved: true,
  upperIndicesAndTexturesPreserved: true, noseGlassExcluded: true, additionalDrawCalls: 1,
  compression: 'changed primitive stores shared lossless attributes; other Draco primitives unchanged' }
await writeFile(new URL('underside.json', import.meta.url), JSON.stringify(report, null, 2) + '\n')
console.log(JSON.stringify(report))
