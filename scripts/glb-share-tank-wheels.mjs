/** Reuse a representative wheel of each similar kind, preserving each axle, radius and position.
 * Usage: node scripts/glb-share-tank-wheels.mjs kind prepared.glb shared.glb (uncompressed input).
 */
import { NodeIO, PropertyType } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { prune } from '@gltf-transform/functions'

const [kind, input, output] = process.argv.slice(2)
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const document = await io.read(input)
const wheels = document.getRoot().listNodes().filter(node => node.getName().startsWith('wheel-'))
if (!wheels.length) throw new Error('No prepared wheels')
const last = Math.max(...wheels.map(node => Number(node.getName().split('-')[2])))
function typeOf(node) {
  const index = Number(node.getName().split('-')[2]), { radius } = node.getExtras()
  switch (kind) {
    case 't34low': return radius < .26 ? 'small' : 'large'
    case 't3485': return index === 1 || index === last ? 'small' : 'large'
    case 'hotchkiss': return index === 1 ? 'rear' : 'front'
    case 't3485zis': return index === 1 ? 'idler' : index === last ? 'drive' : 'road'
    case 'su76': return index === 1 ? 'idler' : index === last ? 'drive' : radius < .2 ? 'return' : 'road'
    case 'shermanv': return index === 1 ? 'idler' : index === last ? 'drive' : radius < .18 ? 'return' : 'road'
    case 'ussherman': return index === 1 ? 'idler' : index === last ? 'drive' : 'road'
    case 'toldi': return 'road'
    case 'panzer35': return index === 1 ? 'idler' : index === last ? 'drive' : 'return'
    case 'panzer4g': return index === 1 ? 'idler' : index === last ? 'drive' : radius < .07 ? 'return' : 'road'
    case 'panzer4h': return index === 1 ? 'drive' : index === last ? 'idler' : radius < .7 ? 'return' : 'road'
    case 'm13': return index === 1 ? 'idler' : index === last ? 'drive' : radius < .0058 ? 'return' : 'road'
    case 'l640': return radius < 7 ? 'return' : 'road'
    case 'panzer1': case 'panzer2': return index === 1 || index === last ? 'end' : 'road'
    case 'panzer3': return index === 1 || index === last ? 'end' : radius < .14 ? 'return' : 'road'
    case 'panzer3detail': return index === 1 || index === last ? 'end' : radius < .2 ? 'return' : 'road'
    case 'sherman': return index === 1 ? 'drive' : index === last ? 'idler' : radius < .18 ? 'return' : 'road'
    default: throw new Error('Unknown kind: ' + kind)
  }
}
const kinds = new Map()
for (const node of wheels) {
  const parts = node.getMesh().listPrimitives()
  if (parts.length !== 1) throw new Error('Pack wheel primitives first')
  const key = typeOf(node) + '/' + parts[0].getMaterial().getName()
  if (!kinds.has(key)) kinds.set(key, [])
  kinds.get(key).push(node)
}
for (const group of kinds.values()) {
  const triangles = node => node.getMesh().listPrimitives()[0].getIndices().getCount() / 3
  const frequency = new Map()
  for (const node of group) frequency.set(triangles(node), (frequency.get(triangles(node)) ?? 0) + 1)
  // The usual complete wheel, rather than an exceptional clipped piece; smaller wins an equal-frequency tie.
  const donor = [...group].sort((a, b) => frequency.get(triangles(b)) - frequency.get(triangles(a)) || triangles(a) - triangles(b))[0]
  const shared = donor.getMesh(), sourceRadius = donor.getExtras().radius
  const axis = donor.getExtras().axle.findIndex(value => Math.abs(value) > .5)
  const bounds = node => {
    const position = node.getMesh().listPrimitives()[0].getAttribute('POSITION')
    return [position.getMin([])[axis], position.getMax([])[axis]]
  }
  const donorBounds = bounds(donor), original = group.map(node => ({ node, bounds: bounds(node) }))
  for (const { node, bounds: ownBounds } of original) {
    const scale = Array(3).fill(node.getExtras().radius / sourceRadius)
    const width = donorBounds[1] - donorBounds[0]
    scale[axis] = width > 1e-8 ? (ownBounds[1] - ownBounds[0]) / width : 1
    const mirrored = node.getExtras().trackSide !== donor.getExtras().trackSide
    const position = [0, 0, 0]
    position[axis] = (ownBounds[0] + ownBounds[1]) / 2
      - (donorBounds[0] + donorBounds[1]) / 2 * scale[axis] * (mirrored ? -1 : 1)
    const face = document.createNode('rolling-' + typeOf(node)).setMesh(shared).setScale(scale).setTranslation(position)
    if (mirrored) face.setRotation([0, 1, 0, 0])
    node.setMesh(null).addChild(face)
    node.setExtras({ ...node.getExtras(), wheelKind: typeOf(node) })
  }
}
await document.transform(prune({ propertyTypes: [PropertyType.ACCESSOR, PropertyType.MESH], keepAttributes: true, keepExtras: true }))
await io.write(output, document)
console.log(kind, wheels.length, 'wheels;', kinds.size, 'shared wheel meshes')
