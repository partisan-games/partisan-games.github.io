/** Evaluate attribute-aware, index-only simplification while locking open borders. */
import { writeFile } from 'node:fs/promises'
import { NodeIO, PropertyType } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { compactPrimitive, draco, prune } from '@gltf-transform/functions'
import { MeshoptSimplifier } from 'meshoptimizer'
import draco3d from 'draco3dgltf'

const [source, output, reportPath, limit = '.002'] = process.argv.slice(2)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
})
await MeshoptSimplifier.ready
const document = await io.read(source)
const reports = []
for (const node of document.getRoot().listNodes()) {
  if (!['Body', 'Merged'].includes(node.getName())) continue
  for (const primitive of node.getMesh().listPrimitives()) {
    if (primitive.getMaterial().getAlphaMode() === 'BLEND') continue
    if (['Flat', 'fuzel-FACES'].includes(primitive.getMaterial().getName())) continue
    const positions = primitive.getAttribute('POSITION')
    const indices = primitive.getIndices()
    const attributes = primitive.listSemantics().filter(name => name === 'NORMAL'
      || name.startsWith('TEXCOORD_') || name.startsWith('COLOR_'))
    const fields = attributes.map(name => ({ name, accessor: primitive.getAttribute(name) }))
    const width = fields.reduce((n, field) => n + field.accessor.getElementSize(), 0)
    const values = new Float32Array(positions.getCount() * width)
    for (let i = 0; i < positions.getCount(); i++) {
      let offset = i * width
      for (const { accessor } of fields) {
        const row = accessor.getElement(i, [])
        values.set(row, offset)
        offset += row.length
      }
    }
    const weights = fields.flatMap(({ name, accessor }) =>
      Array(accessor.getElementSize()).fill(name.startsWith('TEXCOORD_') ? 1 : .1))
    const before = indices.getCount() / 3
    const [made, error] = MeshoptSimplifier.simplifyWithAttributes(
      new Uint32Array(indices.getArray()), positions.getArray(), 3,
      values, width, weights, null, Math.floor(indices.getCount() * .3 / 3) * 3,
      Number(limit), ['LockBorder'])
    primitive.setIndices(indices.clone().setArray(made))
    compactPrimitive(primitive)
    reports.push({ node: node.getName(), material: primitive.getMaterial().getName(),
      before, after: made.length / 3, error })
  }
}
document.getRoot().listExtensionsUsed().find(extension => extension.extensionName === 'KHR_draco_mesh_compression')?.dispose()
await document.transform(prune({ propertyTypes: [PropertyType.ACCESSOR], keepAttributes: true }),
  draco({ quantizePosition: 16, quantizeTexcoord: 16, quantizeNormal: 12, quantizeColor: 10 }))
await io.write(output, document)
await writeFile(reportPath, JSON.stringify({ method: 'Meshoptimizer simplifyWithAttributes, index-only, LockBorder',
  limit: Number(limit), parts: reports }, null, 2) + '\n')
console.log(JSON.stringify(reports))
