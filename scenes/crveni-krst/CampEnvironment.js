import { BoxGeometry, Group, InstancedMesh, Line3, Matrix4, MeshBasicMaterial, Sphere, Vector3 } from 'three'
import { loadedModel } from '/core3d/assets/models.js'
import CampProp, { campModels } from '/core3d/actor/buildings/CampProp.js'
import worldQueries from '/core3d/actor/characters/worldQueries.js'
import Sandbags, { models as sandbagModels } from '/core3d/actor/buildings/Sandbags.js'

export const models = ['storehouse', 'fence-straight', 'fence-terminal', 'gate', 'timber-screen', 'watchtower']
  .map(kind => campModels[kind]).concat(sandbagModels)
/** The side of a searchlight's shadow map, in pixels: two towers, sharp enough at their 24 m reach. */
const searchlightShadow = 1024
/** How far past a searchlight's lamp a shot still breaks it, in metres, as a shot stops on its housing. */
const lampMargin = .1
/**
 * The side of a square of the camp whose fence is drawn as one, in metres, three by three about its middle: the camera
 * skips the squares outside its view, which a single draw over the whole camp never lets it do.
 */
export const fenceTile = 30

/** Scene-owned assembly: visual fence strands never become solid sight or projectile walls. */
export default class CampEnvironment {
  constructor(layout) {
    this.mesh = new Group()
    this.mesh.name = 'CrveniKrstCamp'
    this.props = []
    this.walkSolids = []
    this.opaqueSolids = []
    const batches = new Map(), surfaces = new Map(), boxes = [], posts = new Set()
    const place = (kind, x, z, angle = 0, scaleX = 1, source = loadedModel(campModels[kind])) => {
      if (kind === 'storehouse' || kind === 'timber-screen') {
        // Existing bullet decals need an ordinary mesh's world matrix, not an instance matrix.
        const mesh = source.clone(true)
        mesh.position.set(x, 0, z)
        mesh.rotation.y = angle
        mesh.scale.x *= scaleX
        this.mesh.add(mesh)
        this.opaqueSolids.push(mesh)
        return
      }
      source.updateMatrixWorld(true)
      const placement = new Matrix4().makeRotationY(angle).scale({ x: scaleX, y: 1, z: 1 })
      placement.setPosition(x, 0, z)
      source.traverse(part => {
        if (!part.isMesh) return
        if (!surfaces.has(part.material)) {
          const material = part.material.clone()
          surfaces.set(part.material, material)
        }
        const key = `${part.geometry.uuid} ${Math.round(x / fenceTile)} ${Math.round(z / fenceTile)}`
        if (!batches.has(key)) batches.set(key, { geometry: part.geometry, material: surfaces.get(part.material), transforms: [], shadow: part.castShadow })
        batches.get(key).transforms.push(placement.clone().multiply(part.matrixWorld))
      })
    }
    const post = (x, z) => {
      const key = `${x.toFixed(3)},${z.toFixed(3)}`
      if (posts.has(key)) return
      posts.add(key)
      place('fence-terminal', x, z)
    }
    const wire = loadedModel(campModels['fence-straight']).getObjectByName('FenceWire')
    if (!wire) throw new Error('Camp fence requires its separately exported FenceWire group')
    for (const { a, b, kind } of layout.walls) {
      const dx = b[0] - a[0], dz = b[1] - a[1], length = Math.hypot(dx, dz)
      const angle = -Math.atan2(dz, dx)
      boxes.push({ x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, angle, length, height: kind === 'timber' ? 2.5 : 2.6 })
      for (let along = 0; along < length - .001; along += 5) {
        const span = Math.min(5, length - along)
        const x = a[0] + dx * along / length, z = a[1] + dz * along / length
        if (kind === 'wire') place('fence-straight', x, z, angle, span / 5, wire)
        else place('timber-screen', x + dx * span / length / 2, z + dz * span / length / 2, angle, span / 5)
      }
      if (kind === 'wire') for (let along = 0; along <= length + .001; along += Math.min(2.5, length))
        post(a[0] + dx * Math.min(along, length) / length, a[1] + dz * Math.min(along, length) / length)
      if (kind === 'wire') post(...b)
    }
    place('storehouse', layout.storehouse.x, layout.storehouse.z)
    boxes.push({ ...layout.storehouse, height: 7.3, angle: 0 })
    for (const batch of batches.values()) {
      const mesh = new InstancedMesh(batch.geometry, batch.material, batch.transforms.length)
      batch.transforms.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
      mesh.castShadow = batch.shadow
      mesh.receiveShadow = true
      mesh.instanceMatrix.needsUpdate = true
      mesh.name = 'CampFence'
      this.mesh.add(mesh)
    }
    const collision = new InstancedMesh(new BoxGeometry(1, 1, 1), new MeshBasicMaterial(), boxes.length)
    boxes.forEach(({ x, z, length, height, angle, depth = .24 }, index) => {
      const matrix = new Matrix4().makeRotationY(angle).scale({ x: length + .12, y: height, z: depth })
      matrix.setPosition(x, height / 2, z)
      collision.setMatrixAt(index, matrix)
    })
    collision.instanceMatrix.needsUpdate = true
    collision.visible = false
    collision.name = 'CampWalkColliders'
    this.mesh.add(collision)
    this.walkSolids.push(collision)
    for (const { x, z, angle } of layout.sandbags) {
      const bags = new Sandbags()
      bags.mesh.position.set(x, 0, z)
      bags.mesh.rotation.y = angle
      this.mesh.add(bags.mesh)
      this.walkSolids.push(bags.mesh)
      this.opaqueSolids.push(bags.mesh)
    }
    const gate = new CampProp(loadedModel(campModels.gate))
    gate.mesh.position.set(layout.gate.x, 0, layout.gate.z)
    gate.setState('open')
    gate.update(1)
    this.mesh.add(gate.mesh)
    this.props.push(gate)
    for (const { x, z, angle } of layout.towers) {
      const tower = new CampProp(loadedModel(campModels.watchtower))
      tower.mesh.position.set(x, 0, z)
      tower.mesh.rotation.y = angle
      tower.setState('sweeping')
      // the beam stops at walls on screen as it does for the guards (`litAt`)
      for (const light of tower.lights) {
        // Snow keeps its surface detail inside the beam; detection uses its cone, not its power.
        light.intensity *= .35
        light.castShadow = true
        light.shadow.mapSize.set(searchlightShadow, searchlightShadow)
        light.shadow.camera.far = light.distance
      }
      this.mesh.add(tower.mesh)
      this.props.push(tower)
      this.opaqueSolids.push(tower.mesh)
    }
    this.mesh.updateMatrixWorld(true)
  }

  /** Walking tests the lower body as well during a jump; flat snow is the ground, never a wire's proxy top. */
  queries() {
    const walk = worldQueries(this.walkSolids), opaque = worldQueries(this.opaqueSolids)
    return { ...opaque, groundAt: () => 0,
      isBlocked: (from, direction, distance) => walk.isBlocked({ ...from, y: Math.max(.1, from.y - .65) }, direction, distance) }
  }

  /**
   * A shot along `strike`, from where it was fired to where it stopped, that passes through a searchlight's lamp puts
   * that searchlight out for good, its beam no longer lighting anyone for the guards (owner); whether it did.
   */
  shootOut({ from, to }) {
    const line = new Line3(new Vector3(from.x, from.y, from.z), new Vector3(to.x, to.y, to.z))
    const lamp = new Sphere(), nearest = new Vector3()
    for (const prop of this.props) {
      if (!prop.lights.some(light => light.visible)) continue
      for (const part of prop.lamps) {
        part.geometry.computeBoundingSphere()
        lamp.copy(part.geometry.boundingSphere).applyMatrix4(part.matrixWorld)
        if (line.closestPointToPoint(lamp.center, true, nearest).distanceTo(lamp.center) > lamp.radius + lampMargin) continue
        prop.setState('off')
        return true
      }
    }
    return false
  }

  litAt(point, clear) {
    const from = new Vector3(), direction = new Vector3(), offset = new Vector3()
    for (const { lights } of this.props) for (const light of lights) {
      if (!light.visible) continue
      light.getWorldPosition(from)
      light.target.getWorldPosition(direction).sub(from).normalize()
      offset.set(point.x, point.y, point.z).sub(from)
      if (offset.lengthSq() < light.distance ** 2 && direction.dot(offset.normalize()) >= Math.cos(light.angle)
        && clear(from, point)) return true
    }
    return false
  }

  update(dt) {
    this.props.forEach(prop => prop.update(dt))
  }

  end() {
    if (this.ended) return
    this.ended = true
    // Scene3D releases geometry, materials and lights; each instance buffer has its own dispose event.
    this.mesh.traverse(part => {
      if (part.isInstancedMesh) part.dispose()
    })
  }
}
