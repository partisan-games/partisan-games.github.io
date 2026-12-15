/** Add a painting map to previously untextured lower surfaces. Keep Draco and existing UVs byte-exact. */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import draco3d from 'draco3dgltf'
import assert from 'node:assert/strict'

const file = new URL('../../../../models/aircraft/messerschmitt-me-262/model.glb', import.meta.url)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() })
const doc = await io.read(fileURLToPath(file))
const root = doc.getRoot()
const node = root.listNodes().find(n => n.getMesh()?.listPrimitives().some(p => p.getMaterial()?.getName() === 'material_6'))
const primitive = node.getMesh().listPrimitives().find(p => p.getMaterial().getName() === 'material_6')
const positions = primitive.getAttribute('POSITION'), indices = Array.from(primitive.getIndices().getArray())
const matrix = node.getWorldMatrix()
const world = Array.from({ length: positions.getCount() }, (_, i) => {
  const [x, y, z] = positions.getElement(i, [])
  return [matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12],
    matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13],
    matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14]]
})
const low = [0, 2].map(axis => Math.min(...world.map(p => p[axis])))
const high = [0, 2].map(axis => Math.max(...world.map(p => p[axis])))
const scale = .875 / Math.max(...high.map((value, i) => value - low[i]))
const offset = high.map((value, i) => (1 - (value - low[i]) * scale) / 2 - low[i] * scale)
const uv = world.map(p => [p[0] * scale + offset[0], p[2] * scale + offset[1]])
if (process.argv.includes('--guide')) {
  await writeFile(new URL('underside-uv.json', import.meta.url), JSON.stringify({ uv, indices, world, low, high, scale, offset }))
} else {
  const raw = await readFile(file)
  const size = raw.readUInt32LE(12), data = JSON.parse(raw.subarray(20, size + 20).toString())
  const original = structuredClone(data), binary = raw.subarray(size + 28)
  const chunks = [binary]
  let length = binary.length
  function view(bytes) {
    const padding = (4 - length % 4) % 4
    chunks.push(Buffer.alloc(padding)); length += padding
    const index = data.bufferViews.length
    data.bufferViews.push({ buffer: 0, byteOffset: length, byteLength: bytes.length })
    chunks.push(bytes); length += bytes.length
    return index
  }
  const floats = new Float32Array(uv.flat())
  const accessor = data.accessors.length
  data.accessors.push({ bufferView: view(Buffer.from(floats.buffer)), componentType: 5126, type: 'VEC2', count: uv.length })
  const materialIndex = data.materials.findIndex(m => m.name === 'material_6')
  const target = data.meshes.flatMap(m => m.primitives).find(p => p.material === materialIndex)
  assert.equal(target.attributes.TEXCOORD_0, undefined)
  target.attributes.TEXCOORD_0 = accessor
  const image = data.images.length
  data.images.push({ mimeType: 'image/webp', bufferView: view(await readFile(new URL('underside.webp', import.meta.url))) })
  const texture = data.textures.length
  data.textures.push({ sampler: 0, extensions: { EXT_texture_webp: { source: image } } })
  const pbr = data.materials[materialIndex].pbrMetallicRoughness
  pbr.baseColorFactor = [1, 1, 1, 1]
  pbr.baseColorTexture = { index: texture }
  data.buffers[0].byteLength = length
  const description = Buffer.from(JSON.stringify(data))
  const json = Buffer.concat([description, Buffer.alloc((4 - description.length % 4) % 4, 32)])
  const bin = Buffer.concat([...chunks, Buffer.alloc((4 - length % 4) % 4)])
  const header = Buffer.alloc(12), jh = Buffer.alloc(8), bh = Buffer.alloc(8)
  header.write('glTF'); header.writeUInt32LE(2, 4); header.writeUInt32LE(28 + json.length + bin.length, 8)
  jh.writeUInt32LE(json.length); jh.write('JSON', 4); bh.writeUInt32LE(bin.length); bh.write('BIN\0', 4)
  // Other surface materials and all old image/geometry bufferViews stay identical.
  assert.deepEqual(data.nodes, original.nodes)
  assert.deepEqual(data.meshes.flatMap(m => m.primitives).map(p => p.indices), original.meshes.flatMap(m => m.primitives).map(p => p.indices))
  assert.deepEqual(data.materials.filter((_, i) => i !== materialIndex), original.materials.filter((_, i) => i !== materialIndex))
  await writeFile(file, Buffer.concat([header, jh, json, bh, bin]))
  const after = await io.read(fileURLToPath(file))
  const afterPrimitive = after.getRoot().listMeshes().flatMap(m => m.listPrimitives()).find(p => p.getMaterial().getName() === 'material_6')
  for (const semantic of ['POSITION', 'NORMAL']) assert.deepEqual(afterPrimitive.getAttribute(semantic).getArray(), primitive.getAttribute(semantic).getArray())
  assert.deepEqual(afterPrimitive.getIndices().getArray(), primitive.getIndices().getArray())
  const actualUV = afterPrimitive.getAttribute('TEXCOORD_0').getArray()
  assert.deepEqual(actualUV, floats)
  console.log(JSON.stringify({ lowerTriangles: indices.length / 3, newUVVertices: uv.length, geometryAndExistingUVUnchanged: true, upperMaterialsAndMapsUnchanged: true }))
}
