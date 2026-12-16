/** Put the Panzer I's hull faces back under the turret and center the pivot on its seat. */
import { NodeIO, PropertyType } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { draco, prune } from '@gltf-transform/functions'
import draco3d from 'draco3dgltf'
import { Matrix3, Matrix4, Vector3 } from '../../../../../libs/three/build/three.module.js'

const [source, output] = process.argv.slice(2)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(),
  'draco3d.encoder': await draco3d.createEncoderModule(),
})
const document = await io.read(source)
const root = document.getRoot()
const find = name => root.listNodes().find(node => node.getName() === name)
const turret = find('turret'), gun = find('gun')
const previous = new Matrix4().fromArray(turret.getWorldMatrix())
const roof = 54.076
const translation = turret.getTranslation()
const anchor = [translation[0], roof, -51.65]
const worldGun = new Vector3(...gun.getWorldTranslation())
turret.setTranslation(anchor)
const toTurret = new Matrix4().fromArray(turret.getWorldMatrix()).invert()
gun.setTranslation(worldGun.applyMatrix4(toTurret).toArray())

function pack(target, sections) {
  const semantics = target.listSemantics()
  const attributes = new Map(semantics.map(name => [name, []]))
  const indices = []
  for (const { primitive, selected, transform } of sections) {
    const remap = new Map()
    const normals = new Matrix3().getNormalMatrix(transform)
    for (const index of selected) {
      if (!remap.has(index)) {
        remap.set(index, attributes.get('POSITION').length / 3)
        for (const [name, values] of attributes) {
          const accessor = primitive.getAttribute(name)
          const size = accessor.getElementSize()
          const value = accessor.getArray().slice(index * size, (index + 1) * size)
          if (name === 'POSITION') new Vector3(...value).applyMatrix4(transform).toArray(value)
          if (name === 'NORMAL') new Vector3(...value).applyNormalMatrix(normals).toArray(value)
          values.push(...value)
        }
      }
      indices.push(remap.get(index))
    }
  }
  for (const [name, values] of attributes) {
    const accessor = target.getAttribute(name)
    const ArrayType = accessor.getArray().constructor
    target.setAttribute(name, accessor.clone().setArray(new ArrayType(values)))
  }
  const accessor = target.getIndices()
  target.setIndices(accessor.clone().setArray(new Uint16Array(indices)))
}

let restored = 0
for (const primitive of turret.getMesh().listPrimitives()) {
  const textured = !!primitive.getMaterial().getBaseColorTexture()
  const hull = find(textured ? 'Material2' : 'Material3')
  const body = hull.getMesh().listPrimitives().find(part => part.getMaterial() === primitive.getMaterial())
  const oldIndices = primitive.getIndices().getArray()
  const points = primitive.getAttribute('POSITION')
  const kept = [], fixed = []
  for (let i = 0; i < oldIndices.length; i += 3) {
    const face = oldIndices.slice(i, i + 3)
    const [a, b, c] = Array.from(face, index => new Vector3(...points.getElement(index, [])).applyMatrix4(previous))
    const upper = Math.max(a.y, b.y, c.y) > roof + .025
    // The roof includes opposite-facing copies extending beyond the turret.
    // Keep the full coplanar layer on the hull so its underside cannot sweep across the deck.
    const destination = upper ? kept : fixed
    destination.push(...face)
  }
  restored += fixed.length / 3
  const toHull = new Matrix4().fromArray(hull.getWorldMatrix()).invert()
  pack(body, [
    { primitive: body, selected: body.getIndices().getArray(), transform: new Matrix4() },
    { primitive, selected: fixed, transform: toHull.multiply(previous) },
  ])
  pack(primitive, [{ primitive, selected: kept, transform: toTurret.clone().multiply(previous) }])
}
if (!restored) throw new Error('No misplaced hull faces were found under the turret')
root.listExtensionsUsed().find(extension => extension.extensionName === 'KHR_draco_mesh_compression')?.dispose()
await document.transform(
  prune({ propertyTypes: [PropertyType.ACCESSOR], keepAttributes: true, keepExtras: true }),
  draco({ quantizePosition: 18, quantizeTexcoord: 17, quantizeNormal: 14, quantizeColor: 12, quantizeGeneric: 16 }),
)
await io.write(output, document)
console.log(`${restored} hull faces restored`)
