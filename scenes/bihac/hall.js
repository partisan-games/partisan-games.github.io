import { BoxGeometry, Group, Mesh, MeshLambertMaterial, PlaneGeometry, SRGBColorSpace, TextureLoader } from 'three'
import { assets } from '/config.js'
import textBoard from '/core3d/geometry/textBoard.js'
import { texts } from '/scenes/texts.js'

/**
 * The hall of the First Session of AVNOJ, in the annex of the Kloster in Bihać, as a reconstruction: its size, stage,
 * presidium table, benches and the slogan above the stage are not from a source, nor is where on its walls hang the
 * portraits and allied flags that Dedijer's diary names ([history](README.md#bihać-novembar-1942)).
 */
export const hallSize = { width: 20, depth: 24, height: 6 }
const wall = .4
const door = { width: 4, height: 3.2 }
const stage = { depth: 5, height: .8 }
const benchRows = 3
/** The benches, as high as a sitter's seat, in two columns `aside` of the aisle, the first row `first` before the stage. */
const bench = { length: 6, depth: .45, height: .5, aside: 5, first: 4, apart: 2.2 }
/** Where on a bench the delegates sit, from its middle, in metres. */
const seatsOnBench = [-1.5, 1.5]
/** Where the presidium sits behind its table, from the middle of the stage. */
const presidiumSeats = [-2, 0, 2]
/** How far before his seat's middle a sitter's body stands, as the clip sits him a little behind it. */
const sitterAhead = .12
/**
 * On the back wall under the slogan, from the left as seen from the door, each portrait with its country's flag on its
 * right: the middle of the portrait across the wall (+x is the left, facing the stage), and the heights of portrait and
 * flag, which keep the shape of their pictures (owner).
 */
const portraits = [['stalin', 'ussr', 6], ['churchill', 'uk', 0], ['roosevelt', 'usa', -6]]
const portrait = { height: 1.8, flag: 1, y: 2.95, gap: .3 }
const pictures = 'game-ready/bihac-avnoj-hall/'

const plaster = new MeshLambertMaterial({ color: 0xd9d0bc })
const wood = new MeshLambertMaterial({ color: 0x6b4a2f })
const boards = new MeshLambertMaterial({ color: 0x8a6a48 })

/** A picture `height` metres high on the inside of the back wall, facing the hall, and its width once it is loaded. */
function hung(file, height, y, z) {
  const material = new MeshLambertMaterial()
  const mesh = new Mesh(new PlaneGeometry(1, 1), material)
  mesh.rotation.y = Math.PI
  // nothing shows until the picture gives the width
  mesh.scale.set(0, height, 1)
  mesh.position.set(0, y, z)
  const width = new TextureLoader().loadAsync(`${assets.images}${pictures}${file}.webp`).then(map => {
    map.colorSpace = SRGBColorSpace
    material.map = map
    material.needsUpdate = true
    mesh.scale.x = height * map.image.width / map.image.height
    return mesh.scale.x
  })
  return { mesh, width }
}

function box(width, height, depth, material, x, z, y = height / 2) {
  const mesh = new Mesh(new BoxGeometry(width, height, depth), material)
  mesh.position.set(x, y, z)
  return mesh
}

function hallArt(height, back) {
  const banner = textBoard(texts.bihac.hallSlogan, { width: 12, height: 1.2, background: '#a8201a', color: '#f4ead2' })
  const onWall = back - wall / 2 - .01
  banner.position.set(0, height - 1.4, onWall)
  banner.rotation.y = Math.PI
  const pending = []
  const hangings = portraits.flatMap(([person, country, across]) => {
    const face = hung(`portrait-${person}`, portrait.height, portrait.y, onWall)
    const flag = hung(`flag-${country}`, portrait.flag, portrait.y, onWall)
    face.mesh.position.x = across
    pending.push(Promise.all([face.width, flag.width]).then(([faceWidth, flagWidth]) => {
      flag.mesh.position.x = across - faceWidth / 2 - portrait.gap - flagWidth / 2
    }))
    return [face.mesh, flag.mesh]
  })
  return { meshes: [banner, ...hangings], ready: Promise.all(pending) }
}

/**
 * The hall, its door in the middle of its front wall at `x`, `z`, the hall behind it toward +z. Gives the group, the
 * meshes a body cannot walk through (its walls and stage, and its door until it is opened), the door, the places
 * of the delegates and of the presidium, each `{ x, z, faces }`, and whether a point is inside.
 */
export default function createHall({ x, z }, retainedArt) {
  const { width, depth, height } = hallSize
  const group = new Group()
  group.position.set(x, 0, z)
  const back = depth - wall / 2
  const side = (width + door.width) / 4

  const walls = [
    box(wall, height, depth, plaster, -width / 2, depth / 2),
    box(wall, height, depth, plaster, width / 2, depth / 2),
    box(width, height, wall, plaster, 0, back),
    box((width - door.width) / 2, height, wall, plaster, -side, 0),
    box((width - door.width) / 2, height, wall, plaster, side, 0),
    box(door.width, height - door.height, wall, plaster, 0, 0, (height + door.height) / 2),
  ]
  const doorLeaf = box(door.width, door.height, wall / 2, wood, 0, 0)
  const stageMesh = box(width - wall * 2, stage.height, stage.depth, wood, 0, depth - stage.depth / 2 - wall)

  const floor = new Mesh(new PlaneGeometry(width, depth), boards)
  floor.rotation.x = -Math.PI / 2
  floor.position.set(0, .02, depth / 2)
  const roof = new Mesh(new PlaneGeometry(width, depth), plaster)
  roof.rotation.x = Math.PI / 2
  roof.position.set(0, height, depth / 2)

  const stageFront = depth - stage.depth - wall
  const table = box(8, .8, 1.2, wood, 0, stageFront + 2, stage.height + .4)
  const art = retainedArt ?? hallArt(height, back)
  const rows = Array.from({ length: benchRows }, (_, row) => stageFront - bench.first - row * bench.apart)
  const benches = rows.flatMap(benchZ => [-bench.aside, bench.aside].map(benchX =>
    box(bench.length, bench.height, bench.depth, wood, benchX, benchZ)))
  group.add(...walls, doorLeaf, stageMesh, floor, roof, table, ...benches, ...art.meshes)

  const world = (place, faces) => ({ x: x + place.x, z: z + place.z, faces: { x: x + place.x, z: z + faces } })
  const delegates = rows.flatMap(benchZ => [-bench.aside, bench.aside].flatMap(benchX =>
    seatsOnBench.map(along => world({ x: benchX + along, z: benchZ + sitterAhead }, depth))))
  const chairZ = stageFront + 2.9
  const chairs = presidiumSeats.map(along => box(.55, bench.height, bench.depth, wood, along, chairZ, stage.height + bench.height / 2))
  group.add(...chairs)
  const presidium = presidiumSeats.map(along => world({ x: along, z: chairZ - sitterAhead }, 0))

  // the walls are where the hall stands before it is first drawn, for the rays that find them
  group.updateMatrixWorld(true)
  return {
    group, art, ready: art.ready, door: doorLeaf, solids: [...walls, stageMesh, doorLeaf], delegates, presidium,
    inside: point => Math.abs(point.x - x) < width / 2 - wall && point.z > z + wall * 2 && point.z < z + depth,
  }
}
