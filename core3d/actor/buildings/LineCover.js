import * as THREE from 'three'
import { createTexture } from '/core3d/helpers.js'
import { createRockPile, rockMaterial } from '/core3d/geometry/rocks.js'
import { createStoneWall, stoneWallMaterial } from '/core3d/geometry/stoneWall.js'
import TownHouse, { modelOf as houseModel } from './TownHouse.js'
import Sandbags, { models as sandbagsModels } from './Sandbags.js'

/**
 * The covers by a country railway that a man fights from: how `high` each stands and how wide it is `across` his line
 * of fire, in metres, and its `parts` from the ground up, each up to `top` of its height, whether it `stops` a round
 * and the `surface` a round strikes on it, as the bursts of `Impacts` show it. Stone and sandbags stop rounds; logs,
 * stumps, a fence and hay let them through, and a barn its plank walls over its stone footing. The logs, stump, fence
 * and hay are drawn in plain shapes, and the barn is the log cabin, until their models come.
 */
export const lineCovers = {
  rocks: { name: 'Kamenje', high: 1.2, across: 2.5, parts: [{ top: 1, stops: true, surface: 'stone' }] },
  wall: { name: 'Suhozid', high: 1.1, across: 4, parts: [{ top: 1, stops: true, surface: 'stone' }] },
  sandbags: { name: 'Džakovi', high: 1.1, across: 2.6, parts: [{ top: 1, stops: true, surface: 'ground' }] },
  logs: { name: 'Složeni trupci', high: .9, across: 2.6, parts: [{ top: 1, stops: false, surface: 'wood' }] },
  stump: { name: 'Panj', high: .75, across: .8, parts: [{ top: 1, stops: false, surface: 'wood' }] },
  fence: { name: 'Plot', high: 1.2, across: 4, parts: [{ top: 1, stops: false, surface: 'wood' }] },
  hay: { name: 'Plast sena', high: 2.6, across: 2.8, parts: [{ top: 1, stops: false, surface: 'ground' }] },
  barn: { name: 'Štala', high: 4.5, across: 6, parts: [{ top: .18, stops: true, surface: 'stone' },
    { top: 1, stops: false, surface: 'wood' }] },
}

/** What to load for the covers. */
export const models = [...sandbagsModels, houseModel('cabin')]

/** Whether a round `height` metres over the ground at a cover of `kind` is stopped by it. */
export const stopsAt = (kind, height) => {
  const { high, parts } = lineCovers[kind]
  const part = parts.find(({ top }) => height <= top * high)
  return Boolean(part?.stops)
}

const wood = new THREE.MeshLambertMaterial({ color: 0x7a5a3c })
const greyWood = new THREE.MeshLambertMaterial({ color: 0x8a8070 })
const hay = new THREE.MeshLambertMaterial({ color: 0xc4ac62 })
/** The stone of the rocks and of the walls, each made once, when first needed. */
const stone = {}
function stoneOf(kind) {
  stone[kind] ??= kind === 'wall' ? stoneWallMaterial()
    : rockMaterial(Object.assign(createTexture({ file: 'terrain/rocks.jpg', repeat: 1 }), { colorSpace: THREE.SRGBColorSpace }))
  return stone[kind]
}

/** A log `length` long and `radius` thick, lying along x. */
const log = (length, radius) => new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.08, length, 9).rotateZ(Math.PI / 2), wood)

/** The shape of each cover, standing on the ground at its middle, its width along x. */
const shapes = {
  rocks: ({ high, across }) => createRockPile({ width: across, height: high, material: stoneOf('rocks') }),
  wall: ({ high, across }) => createStoneWall({ length: across, height: high, material: stoneOf('wall') }),
  sandbags: () => new Sandbags().mesh,
  logs: ({ high, across }) => {
    const group = new THREE.Group(), radius = high / (2 + Math.sqrt(3)) * 1.05
    for (const [x, y] of [[-1, 0], [1, 0], [0, Math.sqrt(3)]]) {
      const piece = log(across, radius)
      piece.position.set(0, radius + y * radius, x * radius)
      group.add(piece)
    }
    return group
  },
  stump: ({ high, across }) => {
    const stump = new THREE.Mesh(new THREE.CylinderGeometry(across * .42, across / 2, high, 10), wood)
    stump.position.y = high / 2
    return stump
  },
  fence: ({ high, across }) => {
    const group = new THREE.Group(), posts = Math.round(across / 1.3) + 1
    for (let i = 0; i < posts; i++) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(.12, high, .12), greyWood)
      post.position.set(-across / 2 + i * across / (posts - 1), high / 2, 0)
      group.add(post)
    }
    for (const share of [.4, .85]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(across, .1, .05), greyWood)
      rail.position.set(0, high * share, .08)
      group.add(rail)
    }
    return group
  },
  hay: ({ high, across }) => {
    const stack = new THREE.Mesh(new THREE.SphereGeometry(across / 2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), hay)
    stack.scale.y = high / (across / 2) * .7
    const top = new THREE.Mesh(new THREE.ConeGeometry(across * .22, high * .4, 10), hay)
    top.position.y = high * .8
    return new THREE.Group().add(stack, top)
  },
  barn: () => new TownHouse('cabin').mesh,
}

/**
 * A cover of `kind` of `lineCovers`, standing on the ground at its middle, its width along x. `blocks()` gives where its
 * parts stand in the world, each a box that `stops` a round or not, of its `surface`, as the scene placed it.
 */
export default class LineCover {
  constructor(kind) {
    this.kind = kind
    Object.assign(this, lineCovers[kind])
    this.mesh = shapes[kind](lineCovers[kind])
    this.mesh.traverse(part => {
      if (part.isMesh) part.castShadow = part.receiveShadow = true
    })
  }

  blocks() {
    const box = new THREE.Box3().setFromObject(this.mesh)
    const height = box.max.y - box.min.y
    let bottom = box.min.y
    return this.parts.map(({ top, stops, surface }) => {
      const min = { ...box.min, y: bottom }
      bottom = box.min.y + top * height
      return { min, max: { ...box.max, y: bottom }, stops, surface }
    })
  }
}
