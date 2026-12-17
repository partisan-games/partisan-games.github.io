/** Remove the named pilot subtrees from an aircraft GLB, preserving its other parts.
 * node scripts/glb-remove-pilot.mjs input.glb output.glb [pilot node names...]
 */
import { NodeIO, PropertyType } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { draco, prune } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'

const [source, destination, ...names] = process.argv.slice(2)
const targets = names.length ? names : ['pilot']
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
})
const document = await io.read(source)
const root = document.getRoot()
const nodes = targets.map(name => {
  const matches = root.listNodes().filter(node => node.getName() === name)
  if (matches.length !== 1) throw new Error(`${source}: expected one node named ${name}, found ${matches.length}`)
  return matches[0]
})

const removed = new Set()
for (const node of nodes) node.traverse(part => removed.add(part))
for (const part of [...removed].reverse()) part.dispose()

const compression = root.listExtensionsUsed().find(extension => extension.extensionName === 'KHR_draco_mesh_compression')
compression?.dispose()
await document.transform(prune({
  propertyTypes: [PropertyType.ACCESSOR, PropertyType.MESH, PropertyType.MATERIAL, PropertyType.TEXTURE],
  keepAttributes: true,
  keepExtras: true,
}))
if (compression) await document.transform(draco({
  quantizePosition: 16, quantizeTexcoord: 16, quantizeNormal: 12, quantizeColor: 10, quantizeGeneric: 16,
}))
await io.write(destination, document)
console.log(`${source}: removed ${removed.size} nodes`)
