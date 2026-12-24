/**
 * Simplify indexed GLB geometry with weighted normals, UVs and colors, locking open borders.
 * Existing positions and attributes are retained. Moving parts use a stricter error bound.
 * node scripts/glb-attribute-simplify.mjs source.glb output.glb report.json [error=.001] [excluded-name-regex] [seams=locked] [moving-error=.0003]
 * permissive relaxes attribute seams on untextured parts, attributes also allows weighted texture seams.
 */
import { readFile, stat, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { NodeIO, PropertyType } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { compactPrimitive, draco, listTextureInfoByMaterial, prune } from '@gltf-transform/functions'
import { MeshoptSimplifier } from 'meshoptimizer'
import draco3d from 'draco3dgltf'
import partNames from '../data/modelParts.json' with { type: 'json' }

const [source, output, reportPath, errorText = '.001', excluded = '^$', seams = 'locked', movingErrorText = '.0003'] = process.argv.slice(2)
if (!source || !output || !reportPath) throw new Error('Expected source, output and report paths')
const errorLimit = Number(errorText)
if (!(errorLimit > 0 && errorLimit <= .01)) throw new Error('Expected error in (0, .01]')
const movingErrorLimit = Number(movingErrorText)
if (!(movingErrorLimit > 0 && movingErrorLimit <= .01)) throw new Error('Expected moving-part error in (0, .01]')
const exclude = new RegExp(excluded)
if (!['locked', 'permissive', 'attributes'].includes(seams)) throw new Error('Expected locked, permissive or attributes seams')
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
})
await MeshoptSimplifier.ready
const document = await io.read(source)
const root = document.getRoot()
const summarize = () => ({
  triangles: root.listMeshes().flatMap(mesh => mesh.listPrimitives())
    .reduce((total, part) => total + (part.getIndices()?.getCount() ?? part.getAttribute('POSITION').getCount()) / 3, 0),
  materials: root.listMaterials().length,
  primitives: root.listMeshes().flatMap(mesh => mesh.listPrimitives()).length,
})
const before = summarize()
const parts = []
const processed = new Set()
for (const node of root.listNodes()) {
  let moving = false
  for (let parent = node; parent; parent = parent.getParentNode())
    moving ||= !!parent.getExtras().moves || new RegExp(`^(${partNames.wheelPrefix}|${partNames.steerPrefix}|track-|${partNames.turret}|${partNames.gun}$|Propeller_|${partNames.propellerPrefix}|${partNames.gearPrefix})`).test(parent.getName())
  for (const primitive of node.getMesh()?.listPrimitives() ?? []) {
    if (processed.has(primitive)) continue
    processed.add(primitive)
    const material = primitive.getMaterial()
    if (material?.getAlphaMode() === 'BLEND' || primitive.listTargets().length
      || primitive.getAttribute('JOINTS_0') || !primitive.getIndices()
      || exclude.test(node.getName()) || exclude.test(material?.getName() ?? '')) continue
    const indices = primitive.getIndices()
    if (indices.getCount() < 192) continue
    const positions = primitive.getAttribute('POSITION')
    const textureCoordinates = new Set(material ? listTextureInfoByMaterial(material).map(info => `TEXCOORD_${info.getTexCoord()}`) : [])
    const fields = primitive.listSemantics().filter(name => name === 'NORMAL'
      || textureCoordinates.has(name) || name.startsWith('COLOR_'))
      .map(name => ({ name, accessor: primitive.getAttribute(name) }))
    const width = fields.reduce((sum, field) => sum + field.accessor.getElementSize(), 0)
    if (!width) continue
    const values = new Float32Array(positions.getCount() * width)
    for (let index = 0; index < positions.getCount(); index++) {
      let offset = index * width
      for (const { accessor } of fields) {
        const row = accessor.getElement(index, [])
        values.set(row, offset)
        offset += row.length
      }
    }
    const weights = fields.flatMap(({ name, accessor }) =>
      Array(accessor.getElementSize()).fill(name.startsWith('TEXCOORD_') ? 1 : .1))
    const limit = moving ? Math.min(errorLimit, movingErrorLimit) : errorLimit
    const flags = ['LockBorder']
    if (seams === 'attributes' || seams === 'permissive' && !fields.some(field => field.name.startsWith('TEXCOORD_')))
      flags.push('Permissive')
    const [made, error] = MeshoptSimplifier.simplifyWithAttributes(
      new Uint32Array(indices.getArray()), positions.getArray(), 3, values, width, weights, null,
      Math.floor(indices.getCount() * .3 / 3) * 3, limit, flags)
    parts.push({ node: node.getName(), material: material?.getName(), moving,
      before: indices.getCount() / 3, after: made.length / 3, error, limit })
    primitive.setIndices(indices.clone().setArray(made))
    compactPrimitive(primitive)
  }
}
root.listExtensionsUsed().find(extension => extension.extensionName === 'KHR_draco_mesh_compression')?.dispose()
await document.transform(prune({ propertyTypes: [PropertyType.ACCESSOR], keepAttributes: true }),
  draco({ encodeSpeed: 0, decodeSpeed: 0,
    quantizePosition: 16, quantizeTexcoord: 16, quantizeNormal: 12, quantizeColor: 10 }))
await io.write(output, document)
const hash = async path => createHash('sha256').update(await readFile(path)).digest('hex')
const report = { method: 'MeshoptSimplifier.simplifyWithAttributes, index-only, LockBorder',
  source, output, errorLimit, excluded, seams, movingErrorLimit,
  before: { ...before, bytes: (await stat(source)).size },
  after: { ...summarize(), bytes: (await stat(output)).size },
  sourceSha256: await hash(source), outputSha256: await hash(output), parts }
await writeFile(reportPath, JSON.stringify(report, null, 2) + '\n')
console.log(JSON.stringify({ before: report.before, after: report.after }))
