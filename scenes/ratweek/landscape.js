import * as THREE from 'three'
import { plantedFirs } from '/core3d/actor/nature/Tree.js'
import { loadedModel } from '/core3d/assets/models.js'
import { trackModel } from '/core3d/actor/buildings/Railway.js'
import { groundWidth, railway, railwayAt, river, road, seeded } from './route.js'
import { paintGround } from './groundPaint.js'

/** How far either side of the middle firs stand: within the ground, by the widest crown of a fir. */
export const firReach = groundWidth / 2 - 6

/** Metres between the points of the ground. */
const landStep = 6
/**
 * The water of the river, a band `half` metres to each side of its middle a little below the floor, drawn smooth
 * along its winding, a point every `step` metres, over the coarser ground of its bed.
 */
const water = { level: -.3, step: 4 }
const waterMaterial = new THREE.MeshLambertMaterial({ color: 0x4f7a86 })
/**
 * The stone face of a tunnel's mouth, `width` wide, `height` high and `depth` thick, with its arch `span` wide and
 * `top` high over the rails; dark within.
 */
const portal = { width: 16, height: 10, depth: 3, span: 6, top: 7.5 }
const portalMaterials = { stone: new THREE.MeshLambertMaterial({ color: 0x8b8579 }), dark: new THREE.MeshBasicMaterial({ color: 0x0d0d0d }) }
let portalGeometries = null

/**
 * A bridge of the road over the river, of the tunnels' stone: its deck `deck` metres thick, its top a little above the
 * ground, and a low parapet `parapet` metres high and `wall` thick along either edge; all of one box made once.
 */
const roadBridge = { deck: .8, top: .35, parapet: .7, wall: .35 }
const unitBox = new THREE.BoxGeometry(1, 1, 1)

/** The road's bridge at `u` of `from`, `length` metres along the route, turned along the road. */
function createRoadBridge(route, { u, length }, from) {
  const group = new THREE.Group()
  const width = 2 * road.half + 2 * roadBridge.wall
  const along = route.roadOn(u + 1) - route.roadOn(u - 1)
  const long = length * Math.hypot(1, along / 2)
  const deck = new THREE.Mesh(unitBox, portalMaterials.stone)
  deck.scale.set(width, roadBridge.deck, long)
  deck.position.y = roadBridge.top - roadBridge.deck / 2
  group.add(deck)
  for (const side of [-1, 1]) {
    const wall = new THREE.Mesh(unitBox, portalMaterials.stone)
    wall.scale.set(roadBridge.wall, roadBridge.parapet, long)
    wall.position.set(side * (width - roadBridge.wall) / 2, roadBridge.top + roadBridge.parapet / 2, 0)
    group.add(wall)
  }
  group.position.set(route.roadOn(u), 0, -(u - from))
  group.rotation.y = Math.atan2(-along, 2)
  return group
}

/** The face and the dark of a tunnel's mouth, made once; the face's front at z 0, its back at `-portal.depth`. */
function sharedPortal() {
  if (portalGeometries) return portalGeometries
  const { width, height, depth, span, top } = portal
  const radius = span / 2
  const arch = new THREE.Path()
  arch.moveTo(-radius, 0)
  arch.lineTo(-radius, top - radius)
  arch.absarc(0, top - radius, radius, Math.PI, 0, true)
  arch.lineTo(radius, 0)
  arch.lineTo(-radius, 0)
  const face = new THREE.Shape()
  face.moveTo(-width / 2, 0)
  face.lineTo(-width / 2, height)
  face.lineTo(width / 2, height)
  face.lineTo(width / 2, 0)
  face.lineTo(-width / 2, 0)
  face.holes.push(arch)
  const stone = new THREE.ExtrudeGeometry(face, { depth, bevelEnabled: false, curveSegments: 8 })
  stone.translate(0, 0, -depth)
  const dark = new THREE.ShapeGeometry(new THREE.Shape(arch.getPoints(8)))
  dark.translate(0, 0, -depth + .05)
  portalGeometries = { stone, dark }
  return portalGeometries
}

/** A tunnel's mouth at `u` of `from`, facing the way the flight comes from, or turned back for its far end. */
function createPortal(u, from, back) {
  const { stone, dark } = sharedPortal()
  const group = new THREE.Group()
  group.add(new THREE.Mesh(stone, portalMaterials.stone), new THREE.Mesh(dark, portalMaterials.dark))
  group.position.set(railwayAt(u), 0, -(u - from))
  group.rotation.y = Math.atan2(railwayAt(u - 1) - railwayAt(u + 1), 2) + (back ? Math.PI : 0)
  return group
}

/** The ground of `route` from `from` to `to`, `from` at local z 0, painted with its own picture. */
function createGround(route, from, to) {
  const length = to - from
  const geometry = new THREE.PlaneGeometry(groundWidth, length, groundWidth / landStep, Math.round(length / landStep))
  geometry.rotateX(-Math.PI / 2)
  geometry.translate(0, 0, -length / 2)
  const { position, uv } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), u = from - position.getZ(i)
    position.setY(i, route.heightAt(x, u))
    uv.setXY(i, .5 + x / groundWidth, (u - from) / length)
  }
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ map: paintGround(route, from, to, groundWidth) }))
  mesh.receiveShadow = true
  return mesh
}

/** The height on the rendered triangle below a point, with the same diagonal as PlaneGeometry. */
function groundSampler(geometry) {
  const { width, height: length, widthSegments: columns, heightSegments: rows } = geometry.parameters
  const { position } = geometry.attributes
  return (x, z) => {
    const column = (.5 + x / width) * columns, row = (1 + z / length) * rows
    if (column < 0 || column > columns || row < 0 || row > rows) return undefined
    const i = Math.min(Math.floor(column), columns - 1), j = Math.min(Math.floor(row), rows - 1)
    const across = column - i, along = row - j
    const a = j * (columns + 1) + i, b = a + columns + 1
    const topRight = position.getY(a + 1), bottomLeft = position.getY(b)
    if (across + along <= 1) return position.getY(a) * (1 - across - along) + topRight * across + bottomLeft * along
    return position.getY(b + 1) * (across + along - 1) + topRight * (1 - along) + bottomLeft * (1 - across)
  }
}

function createWater(route, from, to) {
  const points = [], indices = []
  for (let u = from, i = 0; u <= to + water.step / 2; u += water.step, i++) {
    const middle = route.riverAt(Math.min(u, to)), z = -(Math.min(u, to) - from)
    points.push(middle - river.half, water.level, z, middle + river.half, water.level, z)
    if (i) indices.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i - 1, 2 * i + 1, 2 * i)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return new THREE.Mesh(geometry, waterMaterial)
}

/**
 * The tracks: the main line, leaving a piece out for each bridge and under each tunnel's spur, and the sidings of the
 * stations, each a line of pieces across `u`.
 */
function trackLines(route, from, to) {
  const bridges = route.bridges(from, to), tunnels = route.tunnels(from, to)
  // the pieces at either end of a bridge reach under its ends, those at a tunnel into its mouths
  const skip = u => bridges.some(bridge => Math.abs(u - bridge.u) < (bridge.spans * railway.span - railway.piece) / 2)
    || tunnels.some(({ mouth, end }) => u > mouth + portal.depth && u < end - portal.depth)
  const sidings = route.sidings(from, to).map(siding => ({ ...siding, from: Math.max(from, siding.from), to: Math.min(to, siding.to) }))
  return [{ offset: 0, from, to, skip }, ...sidings]
}

/**
 * The pieces of track from `from` to `to`, every `railway.piece` metres along the railway, each turned along it; one
 * instanced mesh for each part of the track model.
 */
function createTracks(route, from, to) {
  const placements = []
  for (const line of trackLines(route, from, to))
    for (let u = Math.ceil(line.from / railway.piece) * railway.piece; u < line.to; u += railway.piece) {
      if (line.skip?.(u)) continue
      const x = railwayAt(u) + line.offset
      const turn = Math.atan2(railwayAt(u - 1) - railwayAt(u + 1), 2)
      placements.push(new THREE.Matrix4().compose(new THREE.Vector3(x, Math.max(0, route.heightAt(x, u)), -(u - from)),
        new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), turn), new THREE.Vector3(1, 1, 1)))
    }

  const tracks = new THREE.Group()
  if (!placements.length) return tracks
  const model = loadedModel(trackModel)
  model.updateMatrixWorld(true)
  model.traverse(part => {
    if (!part.isMesh) return
    const instances = new THREE.InstancedMesh(part.geometry, part.material, placements.length)
    instances.name = part.name
    placements.forEach((placement, i) => instances.setMatrixAt(i, placement.clone().multiply(part.matrixWorld)))
    instances.receiveShadow = true
    tracks.add(instances)
  })
  return tracks
}

/** Fir trees on the slopes, `count` of them, the same each game for the same piece of land; none past its ground, `firReach` metres either side. */
function createTrees(route, from, to, count) {
  const random = seeded(Math.round(from) + 7)
  const positions = []
  for (let i = 0; i < count; i++) {
    const u = from + (to - from) * random()
    const side = random() < .5 ? -1 : 1
    const x = side * (route.valleyAt(u).floor + 15 + random() * 260)
    if (route.onFloor(x, u) || Math.abs(x) > firReach) continue
    positions.push({ x, y: route.heightAt(x, u), z: -(u - from) })
  }
  return plantedFirs(positions)
}

/**
 * A piece of the land of `route` from `from` to `to`: its ground, the river, the railway and the trees on the hills,
 * with `from` at its local z 0 and the route going on along -z. `ground` is what a shot or a falling plane strikes.
 */
export function createLandPiece(route, from, to) {
  const group = new THREE.Group()
  const ground = createGround(route, from, to)
  const sampleGround = groundSampler(ground.geometry)
  const tracks = createTracks(route, from, to)
  group.add(ground, createWater(route, from, to), tracks, createTrees(route, from, to, 14))
  for (const bridge of route.roadBridges(from, to))
    if (bridge.u >= from && bridge.u < to) group.add(createRoadBridge(route, bridge, from))
  for (const { mouth, end } of route.tunnels(from, to)) {
    if (mouth >= from && mouth < to) group.add(createPortal(mouth, from, false))
    if (end >= from && end < to) group.add(createPortal(end, from, true))
  }
  return {
    group,
    ground,
    tracks,
    heightAt: (x, z) => sampleGround(x, z - group.position.z),
    /** What a rocket or a falling plane strikes: the ground, or over the river its water. */
    surfaceAt(x, z) {
      const height = sampleGround(x, z - group.position.z)
      if (height === undefined) return undefined
      const u = from - (z - group.position.z)
      return Math.abs(x - route.riverAt(u)) < river.half ? Math.max(height, water.level) : height
    },
    /**
     * Frees what is its own: tracks and firs share geometry and materials between pieces, the water, tunnels and the
     * road's bridges theirs.
     */
    dispose() {
      const portalParts = [...Object.values(portalMaterials)]
      group.traverse(part => {
        if (part.isInstancedMesh) return part.dispose()
        if (!part.isMesh || portalParts.includes(part.material)) return
        part.geometry.dispose()
        if (part.material === waterMaterial) return
        part.material.map?.dispose()
        part.material.dispose()
      })
    },
  }
}

const corner = new THREE.Vector3(), box = new THREE.Box3()

/** How deep along `camera`'s view the nearest of `object` lies, in metres: the fog thickens with it, not with distance. */
function nearestDepth(object, camera) {
  if (box.setFromObject(object, false).isEmpty()) return Infinity
  let nearest = Infinity
  for (let i = 0; i < 8; i++) {
    corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)
    nearest = Math.min(nearest, -corner.applyMatrix4(camera.matrixWorldInverse).z)
  }
  return nearest
}

/**
 * The track as deep as it is seen: none past the end of the `fog`, where it would be drawn in the fog's colour alone on
 * ground already of it.
 */
export function showTracks(tracks, camera, fog) {
  tracks.visible = nearestDepth(tracks, camera) < fog.far
}
