import * as THREE from 'three'
import { createTexture } from '/core3d/helpers.js'
import { createRockPile, rockMaterial } from '/core3d/geometry/rocks.js'
import { createStoneWall, stoneWallMaterial } from '/core3d/geometry/stoneWall.js'
import Rural, { rurals } from './Rural.js'
import Sandbags, { models as sandbagsModels } from './Sandbags.js'

/**
 * The covers by a country railway that a man fights from: how `high` each stands and how wide it is `across` his line
 * of fire, in metres, and its `parts` from the ground up, each up to `top` of its height, whether it `stops` a round
 * and the `surface` a round strikes on it, as the bursts of `Impacts` show it. Stone and sandbags stop rounds; logs,
 * stumps, a fence and hay let them through, and a barn its plank walls over its stone footing. The logs, stump, fence,
 * hay and barn are models of the village (`Rural`), each as high and wide as it is drawn.
 */
export const lineCovers = {
  rocks: { name: 'Kamenje', high: 1.2, across: 2.5, parts: [{ top: 1, stops: true, surface: 'stone' }] },
  wall: { name: 'Suhozid', high: 1.1, across: 4, parts: [{ top: 1, stops: true, surface: 'stone' }] },
  sandbags: { name: 'Džakovi', high: 1.1, across: 2.6, parts: [{ top: 1, stops: true, surface: 'ground' }] },
  logs: { name: 'Složeni trupci', high: .9, across: 3.8, parts: [{ top: 1, stops: false, surface: 'wood' }] },
  stump: { name: 'Panj', high: .9, across: .8, parts: [{ top: 1, stops: false, surface: 'wood' }] },
  fence: { name: 'Plot', high: 1.2, across: 3.2, parts: [{ top: 1, stops: false, surface: 'wood' }] },
  hay: { name: 'Plast sena', high: 3.5, across: 2.5, parts: [{ top: 1, stops: false, surface: 'ground' }] },
  barn: { name: 'Štala', high: 5, across: 5.8, parts: [{ top: .18, stops: true, surface: 'stone' },
    { top: 1, stops: false, surface: 'wood' }] },
}

/** The model of the village each of these covers is, and whether it lies turned, its width along z. */
export const villageModels = { logs: ['log-pile', true], stump: ['mossy-stump'], fence: ['fence-corner', true], hay: ['haystack'],
  barn: ['metal-roof-barn'] }

/** What to load for the covers. */
export const models = [...sandbagsModels, ...Object.values(villageModels).map(([kind]) => rurals[kind].model)]

/** Whether a round `height` metres over the ground at a cover of `kind` is stopped by it. */
export const stopsAt = (kind, height) => {
  const { high, parts } = lineCovers[kind]
  const part = parts.find(({ top }) => height <= top * high)
  return Boolean(part?.stops)
}

/** The stone of the rocks and of the walls, each made once, when first needed. */
const stone = {}
function stoneOf(kind) {
  stone[kind] ??= kind === 'wall' ? stoneWallMaterial()
    : rockMaterial(Object.assign(createTexture({ file: 'pixel-art/terrain/rocks.webp', repeat: 1 }), { colorSpace: THREE.SRGBColorSpace }))
  return stone[kind]
}

/** A model of the village, its width along x. */
function village(kind, turned) {
  const { mesh } = new Rural(kind)
  if (!turned) return mesh
  mesh.rotation.y = Math.PI / 2
  return new THREE.Group().add(mesh)
}

/** The shape of each cover, standing on the ground at its middle, its width along x. */
const shapes = {
  rocks: ({ high, across }) => createRockPile({ width: across, height: high, material: stoneOf('rocks') }),
  wall: ({ high, across }) => createStoneWall({ length: across, height: high, material: stoneOf('wall') }),
  sandbags: () => new Sandbags().mesh,
  ...Object.fromEntries(Object.entries(villageModels).map(([kind, [model, turned]]) => [kind, () => village(model, turned)])),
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
