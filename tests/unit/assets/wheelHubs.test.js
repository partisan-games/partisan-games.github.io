import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { Vector3 } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const root = new URL('../../../assets/models/', import.meta.url)

/** The models whose wheels are cut into parts that roll (`scripts/glb-wheels.py`), read from their glTF JSON alone. */
const wheeled = readdirSync(root, { recursive: true }).filter(name => name.endsWith('.glb')).filter(name => {
  const bytes = readFileSync(new URL(name.replaceAll('\\', '/'), root))
  const json = JSON.parse(bytes.toString('utf8', 20, 20 + bytes.readUInt32LE(12)))
  return json.nodes?.some(node => node.name?.startsWith('wheel-') && node.extras?.radius)
}).map(name => name.replaceAll('\\', '/'))

async function parse(name) {
  const bytes = readFileSync(new URL(name, root))
  return (await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '')).scene
}

const insideOf = (object, ancestor) => object && (object === ancestor || insideOf(object.parent, ancestor))

/**
 * The triangles of `scene` off its wheels that are of a material of a wheel and lie wholly within it: closer to its axle
 * than its radius and, along the axle, within half the radius of its middle, as a hub cap does. A material the hull also
 * has elsewhere, as a paint the wheels share with it, is the hull's own there: its axles and arches.
 */
function wheelPartsOnHull(scene) {
  scene.updateMatrixWorld(true)
  const wheels = []
  scene.traverse(object => {
    if (!object.name.startsWith('wheel-') || !object.userData.radius) return
    const materials = new Set()
    object.traverse(part => part.isMesh && materials.add(part.material.name))
    const scale = object.getWorldScale(new Vector3()).y
    wheels.push({ object, materials, middle: object.getWorldPosition(new Vector3()), radius: object.userData.radius * scale,
      axle: new Vector3(...object.userData.axle).transformDirection(object.matrixWorld) })
  })
  const within = ({ middle, radius, axle }, point) => {
    const gap = point.clone().sub(middle)
    const along = gap.dot(axle)
    return Math.abs(along) < radius / 2 && gap.addScaledVector(axle, -along).length() < radius
  }
  const found = []
  scene.traverse(mesh => {
    if (!mesh.isMesh || wheels.some(({ object }) => insideOf(mesh, object))) return
    const { geometry: { attributes: { position }, index } } = mesh
    const count = index ? index.count : position.count
    const corner = i => new Vector3().fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(mesh.matrixWorld)
    const own = wheels.filter(({ materials }) => materials.has(mesh.material.name))
    const faces = new Map()
    for (let t = 0; t < count; t += 3) {
      const corners = [t, t + 1, t + 2].map(corner)
      const wheel = own.find(wheel => corners.every(point => within(wheel, point)))
      if (!wheel) return
      faces.set(wheel, (faces.get(wheel) ?? 0) + 1)
    }
    for (const [wheel, number] of faces) found.push(`${number} triangles of ${mesh.material.name} by ${wheel.object.name}`)
  })
  return found
}

test('what of a wheel lies within it, as its hub cap, rolls and steers with it rather than standing on the hull', async() => {
  assert.ok(wheeled.length > 5, 'the wheeled models are found')
  const found = {}
  for (const name of wheeled) {
    const parts = wheelPartsOnHull(await parse(name))
    if (parts.length) found[name] = parts
  }
  assert.deepEqual(found, {})
})
