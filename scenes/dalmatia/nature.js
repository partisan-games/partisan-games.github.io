import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { createStoneWall } from '/core3d/geometry/stoneWall.js'
import { loadedModel } from '/core3d/assets/models.js'
import { trees } from '/core3d/actor/nature/Tree.js'
import { seeded } from '/core/utils.js'

const { randFloat, randInt } = THREE.MathUtils

/**
 * The pale limestone gravel of the karst, as on the owner's photo of a Velebit pasture, from the land's lowest to its
 * highest, whiter on the heights; the world-space grass and gravel material supplies its surface detail.
 */
const limestone = [0x9e9d92, 0xbdbbb2, 0xd8d6cf].map(hex => new THREE.Color(hex))

/** The colour of the karst at `height`, from 0 at the land's lowest to 1 at its highest. */
export function groundColour(height, colour = new THREE.Color()) {
  const at = Math.min(Math.max(height, 0), 1) * (limestone.length - 1), i = Math.min(Math.floor(at), limestone.length - 2)
  return colour.copy(limestone[i]).lerp(limestone[i + 1], at - i)
}

/** Three crossing leaf sprays give a broken silhouette with six triangles per shrub. */
const shrubShape = (() => {
  const cards = [0, 1, 2].map(i => {
    const height = [.58, .66, .61][i]
    return new THREE.PlaneGeometry([1, .88, .94][i], height)
      .rotateZ([.08, -.1, .04][i]).rotateY(i * 1.05)
      .translate([-.06, .07, 0][i], height / 2, [0, -.04, .06][i])
  })
  const shape = mergeGeometries(cards)
  cards.forEach(card => card.dispose())
  return shape
})()
/** A tuft of grass, five open blades fanned out, 40 cm high. */
const tuftShape = mergeGeometries([0, 1, 2, 3, 4].map(i => new THREE.ConeGeometry(.03, .4, 3, 1, true).translate(0, .2, 0)
  .rotateZ(.4 * Math.cos(i * 1.26)).rotateX(.4 * Math.sin(i * 1.26))))

/**
 * The sparse growth of grazed karst, `perHectare` and the spread of their `size`: dark juniper, green brush and grey
 * sage, and tufts of grass, green and some dried; within `reach` metres of the road, beyond which the haze hides them.
 */
const plants = {
  shrub: { shape: shrubShape, perHectare: 40, size: [.6, 1.6], colours: [0xa7b29a, 0x9eac92, 0xb8beaa, 0x8d9e86] },
  tuft: { shape: tuftShape, perHectare: 110, size: [.7, 1.2], colours: [0x6f8a3c, 0x7f9a46, 0x8c9a52, 0xb5a165] },
}
const reach = 80

/** A place by chance within `from` to `to` metres of the road of `curve`, on either side. */
function besideRoad(curve, from, to) {
  const u = Math.random(), at = curve.getPointAt(u), way = curve.getTangentAt(u)
  const aside = randFloat(from, to) * (Math.random() < .5 ? -1 : 1), ahead = randFloat(-to, to)
  return [at.x - way.z * aside + way.x * ahead, at.z + way.x * aside + way.z * ahead]
}

/** Whether `x, z` is clear of every `[x, z, radius]` of `clear`. */
const isClear = (clear, x, z) => clear.every(([cx, cz, radius]) => Math.hypot(x - cx, z - cz) >= radius)

/** Reuse the loaded oak leaf cutout; opaque depth-tested cards need no transparency sorting. */
function shrubMaterial() {
  let leaves
  loadedModel(trees.oak.model).traverse(part => {
    const materials = part.material ? [].concat(part.material) : []
    leaves ||= materials.find(material => material.name === 'oakblaetter')
  })
  const material = new THREE.MeshLambertMaterial({ map: leaves.map, alphaTest: .5, side: THREE.DoubleSide })
  material.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float leafTone = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722));
      diffuseColor.rgb = mix(vec3(leafTone), diffuseColor.rgb, .35) * vec3(.70, .75, .61);`)
  }
  material.customProgramCacheKey = () => 'dalmatia-shrub-leaf-sprays'
  return material
}

/** Copies keep their transforms and colours, in patches the camera and the sun can cull separately. */
function growthPatches(source) {
  const patches = new Map(), matrix = new THREE.Matrix4(), position = new THREE.Vector3()
  const colour = new THREE.Color(), size = 128
  for (let i = 0; i < source.count; i++) {
    source.getMatrixAt(i, matrix)
    position.setFromMatrixPosition(matrix)
    const key = `${Math.floor(position.x / size)} ${Math.floor(position.z / size)}`
    if (!patches.has(key)) patches.set(key, [])
    patches.get(key).push(i)
  }
  const meshes = [...patches.values()].map(indices => {
    const mesh = new THREE.InstancedMesh(source.geometry, source.material, indices.length)
    mesh.name = source.name
    mesh.castShadow = source.castShadow
    mesh.receiveShadow = source.receiveShadow
    indices.forEach((index, i) => {
      source.getMatrixAt(index, matrix)
      mesh.setMatrixAt(i, matrix)
      if (source.instanceColor) {
        source.getColorAt(index, colour)
        mesh.setColorAt(i, colour)
      }
    })
    mesh.computeBoundingSphere()
    return mesh
  })
  source.dispose()
  return meshes
}

/**
 * The juniper, sage and dry grass strewn over the karst beside the road of `curve`, more in the hollows, none on the
 * road (`roadDistance`) nor in the places `clear` keeps (`[x, z, radius]`), standing on the ground `groundAt` gives;
 * `heightAt` is the land's height from 0 at its lowest to 1 at its highest.
 */
export function vegetation({ curve, groundAt, heightAt, roadDistance, clear }) {
  const placement = new THREE.Object3D(), colour = new THREE.Color()
  const hectares = curve.getLength() * reach * 2 / 10000
  const meshes = Object.entries(plants).map(([kind, { shape, perHectare, size, colours }]) => {
    const count = Math.round(perHectare * hectares)
    const material = kind === 'shrub' ? shrubMaterial() : new THREE.MeshLambertMaterial({ flatShading: true })
    const mesh = new THREE.InstancedMesh(shape, material, count)
    mesh.name = `KarstGrowth-${kind}`
    for (let i = 0; i < count; i++) {
      let x, z
      do [x, z] = besideRoad(curve, 0, reach)
      while (roadDistance(x, z) < 4 || !isClear(clear, x, z) || Math.random() < heightAt(x, z) * .7)
      const grow = randFloat(...size)
      placement.position.set(x, groundAt(x, z) - .05, z)
      placement.rotation.set(0, Math.random() * Math.PI * 2, 0)
      placement.scale.set(grow, grow * randFloat(.8, 1.2), grow)
      placement.updateMatrix()
      mesh.setMatrixAt(i, placement.matrix)
      mesh.setColorAt(i, colour.set(colours[i % colours.length]).multiplyScalar(randFloat(.85, 1.1)))
    }
    mesh.castShadow = true
    mesh.receiveShadow = true
    return mesh
  })
  return meshes.flatMap(growthPatches)
}

/** Low limestone outcrops: twenty faces each, grouped off the driving corridor without physics bodies. */
export function rockOutcrops({ curve, groundAt, roadDistance, clear, pens, lines, map }) {
  const random = seeded(19430918), range = (a, b) => a + random() * (b - a)
  const length = curve.getLength(), stones = []
  const awayFromWall = (x, z, radius) => lines.every(line => line.slice(1).every(([bx, bz], i) => {
    const [ax, az] = line[i], dx = bx - ax, dz = bz - az
    const t = THREE.MathUtils.clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1)
    return Math.hypot(x - ax - t * dx, z - az - t * dz) > radius + 1
  }))
  for (let along = 28; along < length - 25; along += 44) {
    const at = curve.getPointAt(along / length), way = curve.getTangentAt(along / length)
    for (const side of [-1, 1]) {
      const aside = along < 72 ? range(11, 16) : random() < .65 ? range(12, 25) : range(28, 68)
      const cx = at.x - way.z * aside * side, cz = at.z + way.x * aside * side
      const count = 5 + Math.floor(random() * 4)
      for (let i = 0; i < count; i++) {
        const width = i ? range(1.8, 4.2) : range(4.5, 7), depth = width * range(.55, .9)
        const height = width * range(.3, .45), radius = width * .58
        const x = cx + range(-6, 6), z = cz + range(-6, 6)
        if (roadDistance(x, z) < 6 + radius
          || !clear.every(([px, pz, r]) => Math.hypot(x - px, z - pz) > r + radius)
          || pens.some(([px, pz, size]) => x > px - radius && x < px + size + radius
            && z > pz - radius && z < pz + size + radius)
          || !awayFromWall(x, z, radius)) continue
        // Sink the base to the lowest nearby ground, rather than balancing it above a slope.
        const y = Math.min(groundAt(x, z), groundAt(x - width / 2, z), groundAt(x + width / 2, z),
          groundAt(x, z - depth / 2), groundAt(x, z + depth / 2)) - height * .12
        stones.push({ x, y, z, width, height, depth, yaw: range(0, Math.PI * 2), shade: range(.88, 1) })
      }
    }
  }
  const shape = new THREE.IcosahedronGeometry(1, 0), { position, uv } = shape.attributes
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
    const rx = x * (1 + .15 * Math.sin(z * 5 + y * 3)), rz = z * (1 + .13 * Math.cos(x * 4 - y * 2))
    const ry = Math.max(y, -.4) + .4
    position.setXYZ(i, rx, ry, rz)
    uv.setXY(i, (rx + rz) * .7, ry * .7)
  }
  shape.computeVertexNormals()
  const material = new THREE.MeshLambertMaterial({ map, color: 0xd1d0c5, flatShading: true })
  const mesh = new THREE.InstancedMesh(shape, material, stones.length)
  mesh.name = 'KarstRocks'
  mesh.receiveShadow = true
  const placement = new THREE.Object3D(), colour = new THREE.Color()
  stones.forEach(({ x, y, z, width, height, depth, yaw, shade }, i) => {
    placement.position.set(x, y, z)
    placement.rotation.set(0, yaw, 0)
    placement.scale.set(width / 2, height / 1.4, depth / 2)
    placement.updateMatrix()
    mesh.setMatrixAt(i, placement.matrix)
    mesh.setColorAt(i, colour.setRGB(shade, shade, shade * .97))
  })
  return growthPatches(mesh)
}

/**
 * A dry-stone wall `thickness` metres thick, `sunk` metres into the ground; a car stops against it, as against a bar of
 * it every `piece` metres.
 */
const wall = { thickness: .7, piece: 4, sunk: .25 }

/**
 * The dry-stone walls over the karst, `height` metres high, `lines` each a list of `[x, z]` points along the ground
 * `groundAt` gives: the catalog's Suhozid, low poly with its picture of stone, `wall.sunk` metres into the ground and
 * following it, gathered into one mesh for each square of land of `size` metres, so that the camera draws only those it
 * sees; and unseen bars on `physics` the car stops against. Freed with the scene.
 */
export function dryStoneWalls({ lines, height, groundAt, physics, material, size }) {
  const squares = new Map()
  for (const points of lines) for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1], [bx, bz] = points[i], length = Math.hypot(bx - ax, bz - az)
    const mx = (ax + bx) / 2, mz = (az + bz) / 2, cos = (bx - ax) / length, sin = (bz - az) / length
    // a little longer, so that the pieces of a bending wall meet
    const { geometry } = createStoneWall({ length: length + .3, height: height + wall.sunk, thickness: wall.thickness })
    const { position } = geometry.attributes
    for (let v = 0; v < position.count; v++) {
      const x = position.getX(v), z = position.getZ(v), wx = mx + x * cos - z * sin, wz = mz + x * sin + z * cos
      position.setXYZ(v, wx, position.getY(v) + groundAt(wx, wz) - wall.sunk, wz)
    }
    geometry.computeVertexNormals()
    const key = `${Math.floor(mx / size)},${Math.floor(mz / size)}`
    if (!squares.has(key)) squares.set(key, [])
    squares.get(key).push(geometry)
  }
  const meshes = [...squares.values()].map(pieces => {
    const mesh = new THREE.Mesh(mergeGeometries(pieces), material)
    pieces.forEach(piece => piece.dispose())
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  })

  const unseen = new THREE.MeshBasicMaterial({ visible: false })
  for (const points of lines) for (let i = 1; i < points.length; i++) {
    const [ax, az] = points[i - 1], [bx, bz] = points[i], length = Math.hypot(bx - ax, bz - az)
    const pieces = Math.ceil(length / wall.piece)
    for (let p = 0; p < pieces; p++) {
      const t = (p + .5) / pieces, x = ax + (bx - ax) * t, z = az + (bz - az) * t
      const bar = new THREE.Mesh(new THREE.BoxGeometry(wall.thickness, height, length / pieces), unseen)
      bar.position.set(x, groundAt(x, z) + height / 2 - .1, z)
      bar.rotation.y = Math.atan2(bx - ax, bz - az)
      physics.add(bar, 0)
    }
  }
  return meshes
}

/**
 * Where the walls run: beside the road, `beside` metres off its middle on either side, over the stretches of it
 * between the fractions `stretches` of its length, broken where they would come into the places `clear` keeps; and
 * `pens` square walled pastures of `pen` metres a side, put by chance `away` metres off the road, clear of it and of
 * each other, each with a gap to go in by.
 */
const layout = {
  beside: 5, stretches: [[.03, .06], [.19, .22], [.35, .38], [.52, .55], [.68, .71], [.84, .87]],
  pens: 18, pen: [18, 30], away: [18, 52],
}

/**
 * The `lines` of the dry-stone walls along the road `curve`, and of the `pens`, `[x, z, side]` each, of the pastures,
 * kept out of `clear` and off the road.
 */
export function wallLines({ curve, clear, roadDistance }) {
  const lines = []
  for (const [from, to] of layout.stretches) for (const side of [-1, 1]) {
    let line = []
    for (let u = from; u <= to; u += 2 / curve.getLength()) {
      const at = curve.getPointAt(u), way = curve.getTangentAt(u)
      const x = at.x - way.z * side * layout.beside, z = at.z + way.x * side * layout.beside
      if (isClear(clear, x, z)) line.push([x, z])
      else {
        lines.push(line)
        line = []
      }
    }
    lines.push(line)
  }
  const pens = []
  for (let tries = 0; pens.length < layout.pens && tries < 500; tries++) {
    const side = randInt(...layout.pen)
    let [x, z] = besideRoad(curve, ...layout.away)
    // A first pasture appears at the approach, then others along the whole route, rather than a lucky empty start.
    if (tries < layout.pens) {
      const at = curve.getPointAt(.035 + tries / layout.pens * .9), way = curve.getTangentAt(.035 + tries / layout.pens * .9)
      const aside = (15 + side / 2) * (tries % 2 ? -1 : 1)
      x = at.x - way.z * aside - side / 2
      z = at.z + way.x * aside - side / 2
    }
    const corners = [[x, z], [x + side, z], [x + side, z + side], [x, z + side]]
    const keep = [...clear, ...pens.map(([px, pz, ps]) => [px + ps / 2, pz + ps / 2, ps + side])]
    const free = ([cx, cz]) => isClear(keep, cx, cz) && roadDistance(cx, cz) > 12
    if (!corners.every(free) || !free([x + side / 2, z + side / 2])) continue
    pens.push([x, z, side])
    // round from the gap in its first side, which a herd went in and out by
    lines.push([[x + side * .3, z], ...corners.slice(1), [x, z], [x + side * .1, z]])
  }
  return { lines: lines.filter(line => line.length > 1), pens }
}

/** The meadow of a walled pasture, a grid of `cell` metres in greens, `above` metres over the ground it follows. */
const meadow = { cell: 2, above: .06, colours: [0xa2ad92, 0xabb49c, 0xb2baa4, 0x9da88c].map(hex => new THREE.Color(hex)) }

/**
 * The green meadows inside the walled `pens` (`[x, z, side]`) on the ground `groundAt` gives, grazed short, as one
 * mesh: the karst within the walls is grass, without them gravel.
 */
export function meadows({ pens, groundAt, material }) {
  const pieces = pens.map(([x, z, side]) => {
    const inner = side - wall.thickness, cells = Math.ceil(inner / meadow.cell)
    const geometry = new THREE.PlaneGeometry(inner, inner, cells, cells).rotateX(-Math.PI / 2)
      .translate(x + side / 2, 0, z + side / 2)
    const { position } = geometry.attributes, colours = []
    for (let v = 0; v < position.count; v++) {
      position.setY(v, groundAt(position.getX(v), position.getZ(v)) + meadow.above)
      colours.push(...meadow.colours[randInt(0, meadow.colours.length - 1)].toArray())
    }
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3))
    geometry.setAttribute('grassCover', new THREE.Float32BufferAttribute(new Float32Array(position.count).fill(1), 1))
    geometry.computeVertexNormals()
    return geometry
  })
  const mesh = new THREE.Mesh(mergeGeometries(pieces), material ?? new THREE.MeshLambertMaterial({ vertexColors: true }))
  pieces.forEach(piece => piece.dispose())
  mesh.receiveShadow = true
  return mesh
}

/**
 * The trees of the karst, as on the owner's photo: oaks (owner), about 700 triangles each, in small groves of `count`
 * beside the walled pastures and along the walls by the road, `aside` metres off a wall, each of its own height of
 * `size` times its model's.
 */
const grove = { kinds: ['oak'], count: [3, 5], aside: [3, 7], size: [.7, 1.1] }

/** The existing oak picture keeps its cutout and detail, with a subdued olive leaf response in this scene. */
function oakLeaves(material) {
  if (material.name !== 'oakblaetter') return material
  const look = material.clone()
  look.onBeforeCompile = shader => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float leafTone = dot(diffuseColor.rgb, vec3(.2126, .7152, .0722));
      diffuseColor.rgb = mix(vec3(leafTone), diffuseColor.rgb, .30) * vec3(.52, .57, .46);`)
  }
  look.customProgramCacheKey = () => 'dalmatia-oak-muted-leaves'
  return look
}

/** What to load before `groves` plants a tree. */
export const groveModels = grove.kinds.map(kind => trees[kind].model)

/** A grove beside each pen of `pens` and beside every `lines` of a wall, kept out of `clear` and off the road. */
export function groves({ pens, lines, groundAt, clear, roadDistance }) {
  const places = Object.fromEntries(grove.kinds.map(kind => [kind, []]))
  const plant = (x, z) => {
    if (!isClear(clear, x, z) || roadDistance(x, z) < 6) return
    places[grove.kinds[randInt(0, grove.kinds.length - 1)]].push({ x, y: groundAt(x, z) - .2, z })
  }
  const around = (x, z) => {
    for (let i = randInt(...grove.count); i > 0; i--) plant(x + randFloat(-6, 6), z + randFloat(-6, 6))
  }
  // beyond a corner of the pen, away from the gap
  for (const [x, z, side] of pens) around(x + side + randFloat(...grove.aside), z + side * randFloat(.3, 1))
  for (const line of lines) {
    const [ax, az] = line[0], [bx, bz] = line.at(-1), length = Math.hypot(bx - ax, bz - az)
    if (length < 20) continue
    const out = randFloat(...grove.aside) * (Math.random() < .5 ? -1 : 1)
    around((ax + bx) / 2 - (bz - az) / length * out, (az + bz) / 2 + (bx - ax) / length * out)
  }
  const group = new THREE.Group(), tree = new THREE.Object3D(), matrix = new THREE.Matrix4()
  group.name = 'KarstGroves'
  const looks = new Map()
  const lookOf = material => {
    if (!looks.has(material)) looks.set(material, oakLeaves(material))
    return looks.get(material)
  }
  for (const kind of grove.kinds) {
    const model = loadedModel(trees[kind].model), parts = []
    model.updateMatrixWorld(true)
    model.traverse(part => {
      if (part.isMesh) parts.push(part)
    })
    for (const part of parts) {
      const material = Array.isArray(part.material) ? part.material.map(lookOf) : lookOf(part.material)
      const batch = new THREE.InstancedMesh(part.geometry, material, places[kind].length)
      places[kind].forEach(({ x, y, z }, i) => {
        tree.position.set(x, y, z)
        tree.rotation.y = Math.random() * Math.PI * 2
        tree.scale.setScalar(randFloat(...grove.size))
        tree.updateMatrix()
        batch.setMatrixAt(i, matrix.multiplyMatrices(tree.matrix, part.matrixWorld))
      })
      batch.computeBoundingSphere()
      batch.castShadow = true
      group.add(batch)
    }
  }
  const patches = group.children.flatMap(growthPatches)
  group.clear().add(...patches)
  return group
}
