/**
 * Moves the triangles of a material whose picture shows a part apart, as the tyres in their own corner of a wheels'
 * picture, into a material of their own: a copy with the same picture, so the model looks the same with it, and the
 * catalog's bare look can give that part its own colour (BARE_COLOURS in scripts/paint-vehicles.py). A triangle moves
 * when the middle of its UV lies in the rectangle `u0,v0,u1,v1` (glTF UV, v down from the picture's top).
 *
 * node scripts/glb-uv-to-material.mjs <file> <material> <u0,v0,u1,v1> [name, tyre] [out file]
 *
 * The file is an un-Draco'd copy (`node scripts/glb-draco.mjs --undo`); afterwards the geometry goes back under Draco.
 */
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'

const [file, materialName, rectangle, name = 'tyre', out = file] = process.argv.slice(2)
const [u0, v0, u1, v1] = rectangle.split(',').map(Number)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const document = await io.read(file)
const source = document.getRoot().listMaterials().find(material => material.getName() === materialName)
if (!source) throw new Error(`no material ${materialName}`)
const copy = source.clone().setName(name)

let moved = 0, kept = 0
for (const mesh of document.getRoot().listMeshes()) for (const primitive of mesh.listPrimitives()) {
  if (primitive.getMaterial() !== source) continue
  const uv = primitive.getAttribute('TEXCOORD_0'), indices = primitive.getIndices()
  const index = Array.from(indices.getArray())
  const inside = [], outside = []
  for (let t = 0; t < index.length; t += 3) {
    const corners = index.slice(t, t + 3)
    const [u, v] = [0, 1].map(axis => corners.reduce((sum, i) => sum + uv.getElement(i, [])[axis], 0) / 3)
    ;(u >= u0 && u <= u1 && v >= v0 && v <= v1 ? inside : outside).push(...corners)
  }
  if (!inside.length) continue
  const Indices = indices.getArray().constructor
  const part = primitive.clone().setMaterial(copy)
  part.setIndices(document.createAccessor().setType('SCALAR').setArray(new Indices(inside)).setBuffer(indices.getBuffer()))
  mesh.addPrimitive(part)
  if (outside.length) indices.setArray(new Indices(outside))
  else mesh.removePrimitive(primitive)
  moved += inside.length / 3
  kept += outside.length / 3
}
console.log(`${name}: ${moved} triangles moved, ${kept} stay in ${materialName}`)
if (!moved) process.exit(1)
await io.write(out, document)
