/** Rejoin the preserved wheels with the simplified structure, then pack the comparison GLB. */
import { NodeIO, PropertyType } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { draco, joinPrimitives, prune } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'

const [path] = process.argv.slice(2)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
})
const document = await io.read(path)
const root = document.getRoot()
const structure = root.listNodes().find(node => node.getName() === 'Object_4')
const wheels = root.listNodes().find(node => node.getName() === 'DFS_wheels')
if (structure.getWorldMatrix().some((value, index) => Math.abs(value - wheels.getWorldMatrix()[index]) > 1e-8))
  throw new Error('The wheels and structure must use the same coordinate frame')
const mesh = structure.getMesh()
const parts = [...mesh.listPrimitives(), ...wheels.getMesh().listPrimitives()]
const joined = joinPrimitives(parts)
for (const part of mesh.listPrimitives()) mesh.removePrimitive(part)
mesh.addPrimitive(joined)
wheels.getMesh().dispose()
wheels.dispose()
for (const part of parts) part.dispose()
await document.transform(prune({ propertyTypes: [PropertyType.ACCESSOR], keepAttributes: true }),
  draco({ quantizePosition: 16, quantizeTexcoord: 16, quantizeNormal: 12 }))
await io.write(path, document)
