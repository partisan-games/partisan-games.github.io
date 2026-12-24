/**
 * A belt whose image already carries the steel colour needs a white material
 * multiplier. Applying the old steel factor again makes the link pattern black.
 * Input is uncompressed; this changes only the pictured belt's colour factor.
 * node scripts/glb-painted-belt-color.mjs input.glb output.glb
 */
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'

const [source, target] = process.argv.slice(2)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const document = await io.read(source)
const materials = new Set(document.getRoot().listNodes()
  .filter(node => ['track-left', 'track-right'].includes(node.getName()))
  .flatMap(node => node.getMesh().listPrimitives().map(part => part.getMaterial())))
if (!materials.size) throw new Error('No moving belt materials')
for (const material of materials) {
  if (!material.getBaseColorTexture()) throw new Error('No painted belt image')
  material.setBaseColorFactor([1, 1, 1, 1])
}
await io.write(target, document)
console.log('Removed the duplicate colour multiplier from', materials.size, 'painted belt material(s)')
