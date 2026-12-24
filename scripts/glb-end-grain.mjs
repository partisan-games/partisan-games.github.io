// Gives the flat cut at the foot of a tree's trunk, one material without a picture, its end grain: `picture` laid flat
// on the cut, its middle at the cut's middle and its edge at the cut's edge, so a felled tree shows rings, not a blank.
// node scripts/glb-end-grain.mjs <model.glb> <material> <picture.webp>
import { readFile } from 'node:fs/promises'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import draco3d from 'draco3dgltf'

const [file, materialName, pictureFile] = process.argv.slice(2)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
})
const document = await io.read(file)
const root = document.getRoot()
const material = root.listMaterials().find(m => m.getName() === materialName)
if (!material) throw new Error(`no material ${materialName}`)
const picture = document.createTexture('end-grain').setImage(await readFile(pictureFile)).setMimeType('image/webp')
material.setBaseColorTexture(picture).setBaseColorFactor([1, 1, 1, 1])
for (const mesh of root.listMeshes()) for (const primitive of mesh.listPrimitives()) {
  if (primitive.getMaterial() !== material) continue
  const position = primitive.getAttribute('POSITION')
  const points = Array.from({ length: position.getCount() }, (_, i) => position.getElement(i, []))
  // the cut lies across the trunk: its two widest axes span it
  const spans = [0, 1, 2].map(axis => {
    const values = points.map(p => p[axis])
    return { axis, min: Math.min(...values), max: Math.max(...values) }
  }).sort((a, b) => (b.max - b.min) - (a.max - a.min))
  const [u, v] = spans
  const uv = new Float32Array(points.flatMap(p => [(p[u.axis] - u.min) / (u.max - u.min), (p[v.axis] - v.min) / (v.max - v.min)]))
  primitive.setAttribute('TEXCOORD_0', document.createAccessor().setType('VEC2').setArray(uv).setBuffer(position.getBuffer()))
}
await io.write(file, document)
