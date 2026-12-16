import * as THREE from 'three'
import { plantedFirs } from '/core3d/actor/nature/Tree.js'
import { loadedModel } from '/core3d/assets/models.js'
import TownHouse from '/core3d/actor/buildings/TownHouse.js'
import { warDebris } from '/core3d/actor/buildings/WarDebris.js'
import LineCover from '/core3d/actor/buildings/LineCover.js'
import Rural from '/core3d/actor/buildings/Rural.js'
import { narrowTrackModel } from '/core3d/actor/buildings/Railway.js'
import { texts } from '/scenes/texts.js'
import { creekAt, cutAt, defence, gradeAt, liftAt, menOf, slopeAt, stretchAt, trackHeight } from './defence.js'
import forestFloor, { surfaceTexture } from './groundMaterial.js'
import { lineZ, ostrelj, travelOf } from './settings.js'

/** A `Box3` as a block that a round may enter. */
export const blockOf = ({ min, max }) => ({ x: (min.x + max.x) / 2, y: (min.y + max.y) / 2, z: (min.z + max.z) / 2,
  size: { length: max.x - min.x, height: max.y - min.y, width: max.z - min.z } })
/** The part of the trestle bridge's model that is its deck, and the colour of the creek's water under it. */
const bridgeDeck = 'path_path_0'
const creekWater = 0x4f6b6e
/** How far up the water tower its tank begins, of its height. */
const tankFrom = .45

const castShadows = group => group.traverse(part => {
  if (part.isMesh) part.castShadow = part.receiveShadow = true
})

/**
 * A soft dark patch on the floor of `box` where what stands in it would cast its shadow with the sun shining from
 * `sun`: its footprint stretched away from the sun as far as its height throws it.
 */
export function shadowPatch(box, sun, { margin = .4, darkness = .45 } = {}) {
  const size = 16, data = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    // from clear at its border to full a quarter of the way in
    const inward = Math.min(x, y, size - 1 - x, size - 1 - y) / (size / 4)
    data[(y * size + x) * 4 + 3] = Math.round(255 * Math.min(1, inward))
  }
  const map = new THREE.DataTexture(data, size, size)
  map.magFilter = map.minFilter = THREE.LinearFilter
  map.needsUpdate = true
  const height = box.max.y - box.min.y
  const reach = { x: -sun.x / sun.y * height, z: -sun.z / sun.y * height }
  const from = { x: Math.min(box.min.x, box.min.x + reach.x) - margin, z: Math.min(box.min.z, box.min.z + reach.z) - margin }
  const to = { x: Math.max(box.max.x, box.max.x + reach.x) + margin, z: Math.max(box.max.z, box.max.z + reach.z) + margin }
  const patch = new THREE.Mesh(new THREE.PlaneGeometry(to.x - from.x, to.z - from.z),
    new THREE.MeshBasicMaterial({ map, color: 0x000000, transparent: true, opacity: darkness, depthWrite: false }))
  patch.rotation.x = -Math.PI / 2
  patch.position.set((from.x + to.x) / 2, box.min.y + .02, (from.z + to.z) / 2)
  return patch
}

/** How high the stony bank beyond the siding stands at `x`, rising evenly from its foot to its top. */
export function bankAt(x) {
  const { foot, top, rise } = ostrelj.bank
  return THREE.MathUtils.clamp((x - foot) / (top - foot), 0, 1) * rise
}

/**
 * How high the ground stands at `x`, `z`: the country up the plateau's grade, the line's embankments, falling away
 * from its bed, and its cuts, the bank beyond the siding and, past the valley floor, the mountains of the heightmap
 * `relief`, its pixels blended between their neighbours.
 */
export const landHeight = ({ data, width, depth }) => (x, z) => {
  const travel = travelOf(z)
  const line = gradeAt(travel) + liftAt(travel) * (1 - THREE.MathUtils.smoothstep(Math.abs(x), 2.5, 8))
    + cutAt(x, travel) + bankAt(x) - creekAt(travel)
  const { cell, height, z: middle, left, right, rise } = ostrelj.relief
  const near = x < 0 ? left : right
  const out = THREE.MathUtils.smoothstep(Math.abs(x), near, near + rise)
  if (!out) return line
  const u = THREE.MathUtils.clamp(x / cell + width / 2, 0, width - 1.001)
  // down the long line the heightmap repeats, each repeat mirrored, so its edges meet
  const along = THREE.MathUtils.pingpong((z - middle) / cell + depth / 2, depth - 1.001)
  const v = THREE.MathUtils.clamp(along, 0, depth - 1.001)
  const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j
  const at = (a, b) => data[b * width + a]
  const top = THREE.MathUtils.lerp(at(i, j), at(i + 1, j), fu)
  const bottom = THREE.MathUtils.lerp(at(i, j + 1), at(i + 1, j + 1), fu)
  // the heightmap's brightest pixel, white in all three channels, reads 765 / 12
  return line + out * THREE.MathUtils.lerp(top, bottom, fv) * height / (765 / 12)
}

/**
 * How far a ray goes before it runs into the ground of `heightAt`, the walls of the cut and the mountains, looked at
 * every `step` metres up to the haze, beyond which no one is seen; `reach` if it never does.
 */
export function groundAlong(heightAt, from, direction, reach, step = 2) {
  const far = Math.min(reach, ostrelj.visibility.metres)
  const under = d => from.y + direction.y * d < heightAt(from.x + direction.x * d, from.z + direction.z * d)
  for (let d = step; d < far; d += step) {
    if (!under(d)) continue
    // where between the last two looks it goes in, to a tenth of a step
    let [above, below] = [d - step, d]
    while (below - above > step / 10) {
      const middle = (above + below) / 2
      if (under(middle)) below = middle
      else above = middle
    }
    return below
  }
  return reach
}

/** The meadow of the valley and the mountains round it, of `heightAt`, and the station's trodden stony clearing. */
export function ground(heightAt) {
  const group = new THREE.Group()
  const { width, cell, piece } = ostrelj.land
  const { from: start, to: end } = ostrelj.firs
  const middle = (start + end) / 2, length = Math.ceil((end - start + 100) / piece) * piece
  const grass = surfaceTexture({ file: 'terrain/meadow.jpg', repeat: 60 })
  // the grass keeps its size down the long line
  grass.repeat.y = 60 * length / width
  const material = forestFloor(grass)
  const slope = new THREE.Vector3()
  // in square pieces, so the camera skips those beyond the haze, behind it or aside; their normals come from the
  // heights themselves, not from each piece's triangles, so no seam shows where two meet
  for (let near = middle - length / 2; near < middle + length / 2; near += piece)
    for (let left = -width / 2; left < width / 2; left += piece) {
      const geometry = new THREE.PlaneGeometry(piece, piece, piece / cell, piece / cell)
        .rotateX(-Math.PI / 2).translate(left + piece / 2, 0, near + piece / 2)
      const { position, normal, uv } = geometry.attributes
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i), z = position.getZ(i)
        position.setY(i, heightAt(x, z))
        slope.set(heightAt(x - cell, z) - heightAt(x + cell, z), 2 * cell,
          heightAt(x, z - cell) - heightAt(x, z + cell)).normalize()
        normal.setXYZ(i, slope.x, slope.y, slope.z)
        uv.setXY(i, x / width + .5, (middle - z) / length + .5)
      }
      const meadow = new THREE.Mesh(geometry, material)
      meadow.receiveShadow = true
      group.add(meadow)
    }
  grass.colorSpace = THREE.SRGBColorSpace
  const { half, from, to } = ostrelj.clearing
  const stones = new THREE.Mesh(new THREE.PlaneGeometry(half * 2, to - from),
    new THREE.MeshLambertMaterial({ map: surfaceTexture({ file: 'terrain/rocks.jpg', repeat: 6 }), color: 0xb8b4aa }))
  stones.rotation.x = -Math.PI / 2
  stones.position.set(0, .01, (from + to) / 2)
  stones.receiveShadow = true
  stones.material.map.colorSpace = THREE.SRGBColorSpace
  group.add(stones)
  return group
}

/**
 * The bank's slope of stone from its foot up to its top, the whole length of the line, drawn over the ground that
 * follows it.
 */
export function bank() {
  const { foot, top } = ostrelj.bank
  const { from, to } = ostrelj.firs
  const geometry = new THREE.PlaneGeometry(1, 1, 1, 1)
  // two columns of points across the line: the foot and the top
  const across = [foot, top]
  const { position } = geometry.attributes
  for (let i = 0; i < position.count; i++) {
    const column = i % 2, row = Math.floor(i / 2)
    position.setXYZ(i, across[column], bankAt(across[column]), row ? to : from)
  }
  geometry.computeVertexNormals()
  const map = surfaceTexture({ file: 'terrain/rocks.jpg', repeat: 1 })
  map.colorSpace = THREE.SRGBColorSpace
  map.repeat.set((top - foot) / 6, (to - from) / 6)
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ map, color: 0x9a9888, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }))
  mesh.receiveShadow = true
  return mesh
}

/** How long a rail is, between the joints the wheels clack over. */
export const railLength = () => new THREE.Box3().setFromObject(loadedModel(narrowTrackModel)).getSize(new THREE.Vector3()).x

/** A line of track `x` from the main line, from `from` to `to` along z, its model laid end to end. */
export function tracks(x, from = ostrelj.track.from, to = ostrelj.track.to) {
  const piece = loadedModel(narrowTrackModel)
  const length = railLength()
  const group = new THREE.Group()
  group.name = 'RailwayTrack'
  const batches = new Map()
  for (let z = from + length / 2; z - length / 2 < to; z += length) {
    const segment = piece.clone(true)
    // the model runs along x
    segment.rotation.y = Math.PI / 2
    // each piece on its bed, tilted up or down the grade
    const laid = new THREE.Group().add(segment)
    laid.position.set(x, trackHeight(travelOf(z)), z)
    laid.rotation.x = Math.atan(slopeAt(travelOf(z)))
    laid.updateMatrixWorld(true)
    segment.traverse(part => {
      if (!part.isMesh || !part.visible) return
      const materials = Array.isArray(part.material) ? part.material : [part.material]
      const key = `${Math.floor(z / ostrelj.firs.piece)} ${part.geometry.uuid} ${materials.map(material => material.uuid).join('/')}`
      if (!batches.has(key)) batches.set(key, { part, matrices: [] })
      batches.get(key).matrices.push(part.matrixWorld.clone())
    })
  }
  // Short bands retain frustum culling; identical rail parts share their drawing within each band.
  for (const { part, matrices } of batches.values()) {
    const mesh = new THREE.InstancedMesh(part.geometry, part.material, matrices.length)
    mesh.castShadow = part.castShadow
    mesh.receiveShadow = part.receiveShadow
    mesh.renderOrder = part.renderOrder
    matrices.forEach((matrix, index) => mesh.setMatrixAt(index, matrix))
    mesh.computeBoundingSphere()
    group.add(mesh)
  }
  return group
}

/**
 * Firs either side of the line and up the mountains of `heightAt`, never on the clearing or the tracks, `apart` from
 * each other, thinner on the stretches out of the forest.
 */
export function forest(heightAt) {
  const { perMetre, aside: [near, far], from, to, apart, piece, thinned } = ostrelj.firs
  const { half, from: clearFrom, to: clearTo } = ostrelj.clearing
  const count = Math.round(perMetre * (to - from))
  const positions = []
  /** The firs already placed, by the 10 m of the line they stand on, so each new one is checked against its neighbours only. */
  const placed = new Map()
  const near10 = z => [-1, 0, 1].flatMap(k => placed.get(Math.floor(z / 10) + k) ?? [])
  for (let tries = 0; tries < count; tries++) {
    const x = (Math.random() < .5 ? -1 : 1) * THREE.MathUtils.randFloat(near, far)
    const z = THREE.MathUtils.randFloat(from, to)
    if (z > clearFrom && z < clearTo && Math.abs(x) < half + 3) continue
    if (Math.random() > thinned[stretchAt(travelOf(z)).name]) continue
    if (near10(z).some(p => Math.hypot(p.x - x, p.z - z) < apart)) continue
    const fir = { x, y: heightAt(x, z), z }
    positions.push(fir)
    const cell = Math.floor(z / 10)
    placed.set(cell, [...placed.get(cell) ?? [], fir])
  }
  const firs = new THREE.Group()
  // in square pieces, so the camera skips those beyond the haze or behind it instead of drawing every fir each frame
  const pieces = Map.groupBy(positions, ({ x, z }) => `${Math.floor(x / piece)} ${Math.floor(z / piece)}`)
  for (const piece of pieces.values()) firs.add(plantedFirs(piece))
  return firs
}

/**
 * The raised stone platform beside the main line, as high as the flat wagons' `floor`, so men step across onto them,
 * and how high the ground stands at `x`, `z` on it, or 0 off it.
 */
export function platform(floor) {
  const { edge, out, from, to } = ostrelj.platform
  const onPlatform = (x, z) => x < edge && x > out && z > from && z < to ? floor : 0
  const map = surfaceTexture({ file: 'terrain/rocks.jpg', repeat: 3 })
  map.colorSpace = THREE.SRGBColorSpace
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(edge - out, floor, to - from),
    new THREE.MeshLambertMaterial({ map, color: 0xa8a49a }))
  mesh.position.set((edge + out) / 2, floor / 2, (from + to) / 2)
  mesh.castShadow = mesh.receiveShadow = true
  return { mesh, onPlatform }
}

/**
 * The station's name board, dark letters painted on a pale plank, nailed high on the wall of the cabin, whose `box`
 * it is, that looks down the platform.
 */
function sign(box) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 112
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#d9cfb4'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.strokeStyle = '#4a3a28'
  ctx.lineWidth = 8
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8)
  ctx.fillStyle = '#2b241c'
  ctx.font = 'bold 72px Georgia, serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(texts.ostrelj.stationSign, canvas.width / 2, canvas.height / 2 + 4)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  const board = new THREE.Mesh(new THREE.PlaneGeometry(2.3, .5), new THREE.MeshLambertMaterial({ map }))
  board.position.set((box.min.x + box.max.x) / 2, box.min.y + (box.max.y - box.min.y) * .5, box.max.z + .04)
  return board
}

/** The station cabin, and the platform's load along its back, each `[kind, x, z, turn, up]`, on `onPlatform`. */
export function station(onPlatform) {
  const group = new THREE.Group()
  const { kind, x, z, turn } = ostrelj.house
  const house = new TownHouse(kind).mesh
  house.position.set(x, 0, z)
  house.rotation.y = turn
  group.add(house)
  group.add(sign(new THREE.Box3().setFromObject(house)))
  for (const [thing, at, along, yaw = 0, up = 0] of ostrelj.load) {
    const mesh = loadedModel(warDebris[thing].model).clone(true)
    mesh.position.set(at, onPlatform(at, along) + up, along)
    mesh.rotation.y = yaw
    group.add(mesh)
  }
  castShadows(group)
  return group
}

/**
 * The water station down the line, where the train stops `defence.water.at` metres from Oštrelj: the wooden tower
 * of the village models `aside` of the line, beside where the `locomotive` stands, its spout over the line, and its
 * `barrels`, each `[x, along, turn]` from the tower; and the block of its tank, which stops a round over the open
 * posts that carry it.
 */
export function waterStation(heightAt, locomotive) {
  const { aside, facing, barrels } = ostrelj.water
  const engine = new THREE.Box3().setFromObject(locomotive)
  const z = lineZ(defence.water.at) + (engine.min.z + engine.max.z) / 2
  const mesh = new THREE.Group()
  const tower = new Rural('water-tower').mesh
  tower.position.set(aside, heightAt(aside, z), z)
  tower.rotation.y = facing
  mesh.add(tower)
  for (const [x, along, turn] of barrels) {
    const barrel = loadedModel(warDebris.barrel.model).clone(true)
    barrel.position.set(aside + x, heightAt(aside + x, z + along), z + along)
    barrel.rotation.y = turn
    mesh.add(barrel)
  }
  castShadows(mesh)
  const tank = new THREE.Box3().setFromObject(tower)
  tank.min.y += (tank.max.y - tank.min.y) * tankFrom
  return { mesh, blocks: [{ ...blockOf(tank), surface: 'wood' }] }
}

/**
 * The creek past the deep cut, its water across the valley at the bottom of its bed, and the wooden trestle bridge
 * that carries the line over it, its deck under the rails.
 */
export function creek() {
  const { at, depth, inner } = defence.creek
  const z = lineZ(at), rails = trackHeight(at)
  const group = new THREE.Group()
  const bridge = new Rural('trestle-bridge').mesh
  const deck = new THREE.Box3().setFromObject(bridge.getObjectByName(bridgeDeck)).max.y
  bridge.position.set(0, rails - deck, z)
  bridge.traverse(part => {
    if (part.isMesh) part.castShadow = true
  })
  const water = new THREE.Mesh(new THREE.PlaneGeometry(ostrelj.land.width, inner * 2 + 2),
    new THREE.MeshLambertMaterial({ color: creekWater }))
  water.rotation.x = -Math.PI / 2
  water.position.set(0, rails - depth + .4, z)
  return group.add(bridge, water)
}

/** The houses of the hamlet by the line on the ground of `heightAt`, and their blocks, each of which stops a round. */
export function hamlet(heightAt) {
  const mesh = new THREE.Group(), blocks = []
  for (const { at, x, kind } of defence.houses) {
    const house = new TownHouse(kind).mesh
    const z = lineZ(at)
    house.position.set(x, heightAt(x, z), z)
    // its front, +z, to the line
    house.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2
    mesh.add(house)
    blocks.push({ ...blockOf(new THREE.Box3().setFromObject(house)), surface: kind === 'cabin' ? 'wood' : 'stone' })
  }
  castShadows(mesh)
  return { mesh, blocks }
}

/**
 * The covers of the ambushes, of the groups' men and of the station's waves, laid with the country of `heightAt`, each
 * across the line of fire of the man behind it: the blocks of those that stop a round, the wooden ones it passes
 * through, and the box of each man's cover in the world, by the man.
 */
export function covers(heightAt) {
  const mesh = new THREE.Group(), blocks = [], wooden = [], coverOf = new Map()
  const { water, station } = defence
  const men = [...defence.groups.flatMap(menOf), ...station.waves.flat().map(man => ({ man, at: water.at + man.along }))]
  for (const { man, at } of men) {
    if (!man.cover) continue
    const cover = new LineCover(man.cover)
    const z = lineZ(at)
    cover.mesh.position.set(man.x, heightAt(man.x, z), z)
    // its width along the line
    cover.mesh.rotation.y = Math.PI / 2
    mesh.add(cover.mesh)
    for (const { stops, surface, ...box } of cover.blocks())
      (stops ? blocks : wooden).push({ ...blockOf(box), surface })
    coverOf.set(man, new THREE.Box3().setFromObject(cover.mesh))
  }
  return { mesh, blocks, wooden, coverOf }
}
