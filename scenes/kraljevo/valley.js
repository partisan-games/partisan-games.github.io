import * as THREE from 'three'
import groundPicture from './groundPicture.js'
import Tree, { trees } from '/core3d/actor/nature/Tree.js'
import { Ammo, createRigidBody } from '/core3d/physics/index.js'

/**
 * The valley round Kraljevo, in metres, as the way in sees it: the tank comes along +z from Čačak, so its left, +x, is
 * north. The West Morava runs north of the road from Čačak, the Ibar beyond the square, flowing north into it; their
 * water is still. Hills ring the town beyond the fighting, `from` to `to` metres off: the Stolovi high in the south,
 * the Kotlenik over the Morava in the north, low ground east beyond the town and the open valley west towards
 * Čačak, with the Ružić hill of the insurgents' guns behind the tank. Heights are chosen for the picture, not
 * surveyed ([history](../../docs/ISTORIJA.md#kraljevo-oktobar-1941--polazište-za-siege-of-kraljevo)).
 */
export const valley = {
  morava: { x: [70, 100], z: [-400, 330] },
  ibar: { x: [-400, 70], z: [300, 322] },
  bank: 4,
  hills: { from: 380, to: 720, south: 120, north: 70, east: 35, west: 20 },
  ruzica: { x: -120, z: -330, radius: 90, height: 45 },
  willows: { gap: [32, 65], off: [3, 20] },
}

/** The bank's one willow, the lightest, varied tree by tree so that no two stand alike. */
const willow = 'willow-15'
const willowModel = trees[willow].model, treeModel = trees.broadleaf.model
/** Every model of the valley; each of its trees loads its own. */
export const models = [willowModel, treeModel]

const palette = { water: 0x497e7e, bank: 0xb3aa8c, hill: 0x6f7f55 }
/** How high a riverbank stops the tank, in metres. */
const bankWall = 2

const smooth = (from, to, value) => THREE.MathUtils.smoothstep(value, from, to)

// Low terraces in the floodplain. The road, defensive positions, town and river strips sit between them.
const terraces = [
  { x: -48, z: -25, width: 32, length: 65, rise: 6 },
  { x: 45, z: -28, width: 18, length: 72, rise: 4.5 },
  { x: -58, z: 112, width: 35, length: 54, rise: 7 },
  { x: -83, z: 183, width: 37, length: 81, rise: 10 },
  { x: 47, z: 175, width: 17, length: 72, rise: 4 },
]

export function groundHeight(x, z) {
  return terraces.reduce((height, terrace) => {
    const distance = Math.hypot((x - terrace.x) / terrace.width, (z - terrace.z) / terrace.length)
    return Math.max(height, terrace.rise * (1 - smooth(0, 1, distance)))
  }, 0)
}

/** How high the ground stands at `x`, `z`: nothing where the fighting is, rising into the hills round it. */
export function hillHeight(x, z) {
  const { hills, ruzica } = valley
  const distance = Math.hypot(x, z) || 1
  const weights = [[x / distance, hills.north], [-x / distance, hills.south], [z / distance, hills.east], [-z / distance, hills.west]]
    .map(([toward, height]) => [Math.max(0, toward) ** 2, height])
  const total = weights.reduce((sum, [weight]) => sum + weight, 0) || 1
  const range = weights.reduce((sum, [weight, height]) => sum + weight * height, 0) / total
  const angle = Math.atan2(x, z)
  const ridges = 1 + .18 * Math.sin(angle * 7 + 1.3) + .1 * Math.sin(angle * 17 + .4)
  const ring = range * ridges * smooth(hills.from, hills.to, distance)
  const hill = ruzica.height * Math.max(0, 1 - Math.hypot(x - ruzica.x, z - ruzica.z) / ruzica.radius) ** 2
  return Math.max(ring, hill)
}

function material(file, color, repeat) {
  return new THREE.MeshLambertMaterial({ map: groundPicture(file, repeat), color })
}

/**
 * How much of the meadow at `x`, `z` is, for `kind` 0, grass dried by the autumn and, for `kind` 1, bare earth: 0 to 1,
 * in large uneven patches, so the field is not the same all over.
 */
function patches(x, z, kind) {
  const [a, b, c] = [[.071, .023, .089], [.053, .061, .043]][kind]
  const wave = Math.sin(x * a + z * b + kind * 2.3) + Math.sin(z * c - x * .037 + 1.7 + kind) + .6 * Math.sin((x - z * kind) * .19)
  return THREE.MathUtils.clamp((wave - (kind ? .9 : .4)) / 1.2, 0, 1)
}

/**
 * The meadow: its grass passes into dry grass and bare earth as the `cover` of each vertex says, in one draw; the edge
 * of a patch follows the light and dark of the grass instead of a smooth line.
 */
function meadowMaterial() {
  const made = material('terrain/meadow.jpg', 0xd6d8c4, 1)
  const dry = groundPicture('terrain/suva-trava.jpg'), earth = groundPicture('terrain/dirt.jpg')
  made.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, { dryMap: { value: dry }, earthMap: { value: earth } })
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec2 cover;\nvarying vec2 vCover;')
      .replace('#include <uv_vertex>', '#include <uv_vertex>\nvCover = cover;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D dryMap;\nuniform sampler2D earthMap;\nvarying vec2 vCover;')
      .replace('#include <map_fragment>', `
        vec4 grass = texture2D(map, vMapUv);
        float blades = dot(grass.rgb, vec3(.6)) - .25;
        float dried = smoothstep(.3, .7, vCover.x + blades);
        float bare = smoothstep(.3, .7, vCover.y + blades);
        vec4 ground = mix(grass, texture2D(dryMap, vMapUv * .7) * vec4(1., .95, .8, 1.), dried);
        diffuseColor *= mix(ground, texture2D(earthMap, vMapUv * 1.6) * vec4(.85, .78, .66, 1.), bare);`)
  }
  made.addEventListener('dispose', () => {
    dry.dispose()
    earth.dispose()
  })
  return made
}

/** Use the same triangles for the textured valley floor and the tank's wheel contacts. */
export function buildValleyFloor(physics) {
  const axis = (from, to) => [-1000, ...Array.from({ length: (to - from) / 4 + 1 }, (_, i) => from + i * 4), 1000]
  const xs = axis(-120, 64), zs = axis(-100, 272)
  const geometry = new THREE.PlaneGeometry(1, 1, xs.length - 1, zs.length - 1)
  geometry.rotateX(-Math.PI / 2)
  const { position, uv } = geometry.attributes
  for (let row = 0; row < zs.length; row++)
    for (let col = 0; col < xs.length; col++) {
      const i = row * xs.length + col, x = xs[col], z = zs[row]
      position.setXYZ(i, x, groundHeight(x, z), z)
      uv.setXY(i, x / 9, -z / 9)
    }
  geometry.computeVertexNormals()
  const { normal } = geometry.attributes
  const colors = [], cover = []
  for (let i = 0; i < position.count; i++) {
    const shade = .91 + .23 * normal.getX(i) - .19 * normal.getZ(i)
    colors.push(shade, shade, shade)
    const x = position.getX(i), z = position.getZ(i)
    cover.push(patches(x, z, 0), patches(x, z, 1))
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.setAttribute('cover', new THREE.Float32BufferAttribute(cover, 2))
  const ground = new THREE.Mesh(geometry, meadowMaterial())
  ground.material.vertexColors = true
  ground.receiveShadow = true

  const triangles = physics.own(new Ammo.btTriangleMesh())
  const vertices = Array.from({ length: 3 }, () => physics.own(new Ammo.btVector3()))
  const { index } = geometry
  for (let i = 0; i < index.count; i += 3) {
    vertices.forEach((vertex, j) => {
      const n = index.getX(i + j)
      vertex.setValue(position.getX(n), position.getY(n), position.getZ(n))
    })
    triangles.addTriangle(...vertices, false)
  }
  const shape = physics.own(new Ammo.btBvhTriangleMeshShape(triangles, true, true))
  ground.userData.body = createRigidBody({ mesh: ground, shape, mass: 0, own: physics.own })
  physics.add(ground, 0)

  // DecalGeometry processes all supplied triangles, so only give it the ground near the tank.
  const patch = new THREE.BufferGeometry()
  patch.setAttribute('position', position)
  patch.setAttribute('normal', normal)
  const trackSurface = new THREE.Mesh(patch, ground.material)
  const columns = xs.length - 1
  const trackGround = ({ x, z }) => {
    const faces = []
    for (let row = 0; row < zs.length - 1; row++) {
      if (zs[row] > z + 5 || zs[row + 1] < z - 5) continue
      for (let col = 0; col < columns; col++) {
        if (xs[col] > x + 5 || xs[col + 1] < x - 5) continue
        const start = (row * columns + col) * 6
        for (let i = start; i < start + 6; i++) faces.push(index.getX(i))
      }
    }
    patch.setIndex(faces)
    return trackSurface
  }
  return { ground, trackGround }
}

/** The hills as one surface over a ring of the ground, Ružić hill included. */
function createHills() {
  const { hills, ruzica } = valley
  const inner = Math.hypot(ruzica.x, ruzica.z) - ruzica.radius
  const turns = 160, rings = 24
  const points = [], indices = []
  for (let ring = 0; ring <= rings; ring++) {
    const distance = inner + (hills.to - inner) * ring / rings
    for (let turn = 0; turn <= turns; turn++) {
      const angle = turn / turns * Math.PI * 2
      const x = Math.sin(angle) * distance, z = Math.cos(angle) * distance
      // a little below the ground, so where the hills have not risen yet the ground covers them
      points.push(x, hillHeight(x, z) - .1, z)
    }
  }
  for (let ring = 0; ring < rings; ring++)
    for (let turn = 0; turn < turns; turn++) {
      const a = ring * (turns + 1) + turn, b = a + turns + 1
      indices.push(a, b, a + 1, a + 1, b, b + 1)
    }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(points.flatMap((value, i) => i % 3 === 1 ? [] : [value / 8]), 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mesh = new THREE.Mesh(geometry, material('terrain/grass.jpg', palette.hill, 1))
  mesh.receiveShadow = true
  return mesh
}

/** A flat strip from `x[0]` to `x[1]` and `z[0]` to `z[1]`, lying `y` above the ground. */
function strip({ x, z }, map, y) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(x[1] - x[0], z[1] - z[0]), map)
  mesh.rotation.x = -Math.PI / 2
  mesh.position.set((x[0] + x[1]) / 2, y, (z[0] + z[1]) / 2)
  mesh.receiveShadow = true
  return mesh
}

/**
 * Lays out the valley on `physics`: builds the hills and the rivers with their banks, which the tank cannot cross, and
 * gives the trees as pieces to build as their models arrive ([piecesOnDemand](../../core3d/assets/piecesOnDemand.js)).
 */
export function layValley(physics) {
  const { morava, ibar, bank } = valley
  const water = material('water512.jpg', palette.water, 12)
  const sand = material('terrain/sand.jpg', palette.bank, 8)
  const { scene } = physics
  scene.add(createHills())
  const banks = [
    { x: [morava.x[0] - bank, morava.x[1] + bank], z: morava.z },
    { x: ibar.x, z: [ibar.z[0] - bank, ibar.z[1] + bank] },
  ]
  for (const river of banks) scene.add(strip(river, sand, .03))
  for (const river of [morava, ibar]) scene.add(strip(river, water, .05))

  // an unseen wall along each near bank stops the tank at the water
  const wall = ({ x, z }) => {
    const body = new THREE.Mesh(new THREE.BoxGeometry(x[1] - x[0], bankWall, z[1] - z[0]))
    body.visible = false
    body.position.set((x[0] + x[1]) / 2, bankWall / 2, (z[0] + z[1]) / 2)
    physics.add(body, 0)
  }
  wall({ x: [morava.x[0] - bank, morava.x[0]], z: [morava.z[0], ibar.z[0] - bank] })
  wall({ x: [ibar.x[0], morava.x[0]], z: [ibar.z[0] - bank, ibar.z[0]] })
  const willows = new THREE.Group(), terraceTrees = new THREE.Group()
  willows.name = 'Riverbank willows'
  terraceTrees.name = 'Terrace trees'
  scene.add(willows, terraceTrees)
  return [...plantWillows(willows), ...plantTrees(physics, terraceTrees)]
}

/** The willows of the banks in `group`, as pieces: small groups alternate with stretches of open bank. */
function plantWillows(group) {
  const { morava, ibar, bank, willows: row } = valley
  const { randInt, randFloat } = THREE.MathUtils
  const pieces = []
  const plantBank = (from, to, position) => {
    for (let along = from; along < to - 10; along += randFloat(...row.gap)) {
      const count = randInt(1, 3)
      for (let i = 0, offset = 0; i < count && along + offset < to; i++, offset += randFloat(5, 9)) {
        const [x, y, z] = position(along + offset, randFloat(...row.off))
        // leaning a little towards the water or away, taller or wider, each its own
        const lean = [randFloat(-.07, .07), randFloat(0, Math.PI * 2), randFloat(-.07, .07)]
        const size = randFloat(.74, 1.15), spread = randFloat(.8, 1.25)
        pieces.push({ at: { x, z }, models: [willowModel], build: () => {
          const { mesh } = new Tree(willow)
          mesh.position.set(x, y, z)
          mesh.rotation.set(...lean, 'YXZ')
          mesh.scale.multiply(new THREE.Vector3(size * spread, size / spread ** .5, size * spread))
          group.add(mesh)
        } })
      }
    }
  }
  plantBank(...morava.z, (z, off) => [morava.x[1] + bank + off, 0, z])
  plantBank(ibar.x[0], morava.x[0] - bank, (x, off) => [x, 0, ibar.z[1] + bank + off])
  return pieces
}

/** Loose clumps in `group` on the grassy terraces, with the trunks grounded and solid, as pieces. */
function plantTrees(physics, group) {
  const { randInt, randFloat } = THREE.MathUtils
  const trunkGeometry = new THREE.BoxGeometry(.65, 3, .65)
  const pieces = []
  for (const terrace of terraces) {
    const count = randInt(2, 3), phase = randFloat(0, Math.PI * 2)
    for (let i = 0; i < count; i++) {
      const angle = phase + i * Math.PI * 2 / count + randFloat(-.3, .3)
      const x = terrace.x + Math.cos(angle) * randFloat(4, terrace.width * .48)
      const z = terrace.z + Math.sin(angle) * randFloat(5, terrace.length * .38)
      const y = groundHeight(x, z)
      const turn = randFloat(0, Math.PI * 2), scale = randFloat(.62, 1.08)
      pieces.push({ at: { x, z }, models: [treeModel], build: () => {
        const { mesh } = new Tree('broadleaf')
        mesh.position.set(x, y, z)
        mesh.rotation.y = turn
        mesh.scale.multiplyScalar(scale)
        group.add(mesh)

        const trunk = new THREE.Mesh(trunkGeometry)
        trunk.position.set(x, y + 1.5, z)
        trunk.visible = false
        physics.add(trunk, 0)
      } })
    }
  }
  return pieces
}
