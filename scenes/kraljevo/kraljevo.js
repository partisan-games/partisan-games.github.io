import * as THREE from 'three'
import { groundTexture } from '/core3d/helpers.js'
import { loadedModel } from '/core3d/assets/models.js'
import Milutin, { models as monumentModels } from '/core3d/actor/buildings/Milutin.js'
import Church, { models as churchModels } from '/core3d/actor/buildings/Church.js'
import Tree, { trees } from '/core3d/actor/nature/Tree.js'
import TownHouse, { modelOf as townHouseModel } from '/core3d/actor/buildings/TownHouse.js'
import FacadeHouse, { facades as facadeKinds } from '/core3d/actor/buildings/FacadeHouse.js'
import SandbagWall, { models as sandbagsModels } from '/core3d/actor/buildings/SandbagWall.js'
import { models as cannonModels, hitBox, hitModel, wreckModel } from '/core3d/actor/derived/Cannon.js'
import Barricade, { models as barricadeModels } from '/core3d/actor/buildings/Barricade.js'
import WireFence, { models as wireModels } from '/core3d/actor/buildings/WireFence.js'
import WarDebris, { TruckDebris, createScorch, scorchPicture, warDebris } from '/core3d/actor/buildings/WarDebris.js'
import { assets } from '/config.js'
import { sandbagScatter } from './sandbagScatter.js'

/**
 * The way into Kraljevo on 31 October 1941, in metres, the tank coming along +z on the road from Čačak: the wire and
 * the trench before the farming school, a German strongpoint, then a street barred twice, and the square with the
 * monument to the Serbian warriors. The sources name the places, not their distances; these are chosen for play.
 */
export const kraljevo = {
  // an early misty morning (owner, 2026-11-30): a white mist, thickening from `clear` metres, hides all at `metres`,
  // 100 m (owner, 2026-12-06), and no one sees farther; the `sky` pales into it. The low sun stands `from` the tank,
  // in metres, and on a computer casts the shadows of what lies within `shadows` metres of it
  visibility: { metres: 100, clear: 25, color: 0xdde3e6 },
  // where the tank sets out from, and how far from there, in metres, what it sees loads before the Start: at 85 m the
  // mist hides 80% (owner); the rest loads as the game runs
  start: { x: 0, z: -40 }, nearby: 85,
  sky: 'linear-gradient(to bottom, #8fa8ba 0%, #dde3e6 50%)',
  sun: { from: [-45, 22, 40], shadows: 40 },
  road: { width: 8, from: -90, to: 215 },
  // lindens strewn over the fields either side of the road, `aside` metres from its middle, from `from` to `to` along
  // it, and here and there a grove of `grove.trees` within `grove.radius`; each `height` times its model's (owner,
  // 2026-11-29)
  fields: { trees: 40, aside: [6, 60], from: -90, to: 118, height: [.78, 1.12], groves: 4, grove: { trees: [5, 8], radius: 7 } },
  // the insurgents' line round the tank's start, which the attack sets out from after months of siege: a parapet of
  // bags with a way through for the tank, closed by bags at both ends, and a pillbox on the left; no wire of their own
  // bars their way out (owner, 2026-11-29)
  camp: { z: -38, half: 14.9, gap: 2.2, bunker: { x: -19, z: -40 } },
  // cover strewn at random over the open ground between the lines, so no one crosses it bare (owner, 2026-11-29):
  // `count` pieces from `from` to `to` along the road, within `half` of its middle, of the `kinds` that fit there;
  // each piece at least `apart` from the rest and `aside` from the road's middle, clear of the tank's way
  scatter: {
    apart: 4,
    kinds: { bags: { aside: 3 }, lorry: { aside: 7.5 }, tree: { aside: 8 } },
    // the open ground draws from these, a felled tree one time in six
    mix: ['bags', 'bags', 'bags', 'bags', 'lorry', 'tree'],
    // a month of fighting on the same ground: shell holes burnt black, `scorch` metres across, litter of barrels and
    // ammunition boxes, and a `burnt` share of the trees nearer the front struck by shells, not all (owner, 2026-11-29)
    scorches: 34, scorch: [2, 5], litter: 18, burnt: .2,
    stretches: [{ from: -30, to: 42, count: 8, half: 16 }, { from: 48, to: 54, count: 1, half: 14 },
      { from: 67, to: 128, count: 6, half: 16 }, { from: 146, to: 172, count: 2, half: 6.5, kinds: ['bags'] },
      { from: 181, to: 212, count: 2, half: 6.5, kinds: ['bags'] }],
  },
  wire: { z: 45, half: 40 },
  trench: { z: 58, half: 38, gap: 4.5 },
  nests: [{ x: -16, z: 62 }, { x: 18, z: 62 }],
  bunker: { x: -30, z: 72 },
  // the two German guns behind the trench, either side of the road, which fire at the tank (owner, 2026-11-28), every
  // `interval` seconds, half as often as a gun elsewhere: the bot lost every game to them (owner, 2026-12-14)
  guns: [{ x: 8, z: 76 }, { x: -8, z: 76 }], gunInterval: 12,
  // the two tanks the Germans send down the road against the attack, `after` seconds of the game, each along its `path`
  // of a lane of the road and stopping where it ends: the siege records two German tanks at the Ružić hill on 21
  // October, without their type, and the Germans used captured French ones in Serbia, so each is a Renault R35 of the
  // pool in German Dunkelgrau; their number is history, their times, lanes and stops are chosen for play
  // ([history](README.md#kraljevo-oktobar-1941))
  panzers: { kind: 'renault-r35', entries: [
    { after: 90, path: [{ x: -2, z: 104 }, { x: -2, z: 68 }] },
    { after: 120, path: [{ x: 2, z: 104 }, { x: 2, z: 74 }] },
  ] },
  // the tank the player did not choose goes into the attack beside the tank: the final attack had a platoon of two captured tanks, a
  // Hotchkiss and a Renault ([history](README.md#kraljevo-oktobar-1941)); it sets out from before the camp on the left
  // of the road and stops short of the wire, its lane and stop chosen for play
  ally: { path: [{ x: -3, z: -30 }, { x: -3, z: 40 }] },
  school: { x: 31, z: 96 },
  street: { half: 13, from: 130, length: 18, gap: 2, houses: 4, height: [9, 13] },
  barricades: [58, 140, 175],
  // the church on the square, half a turn round from the street, `scale` times the village church it is drawn from;
  // the court across the square from the street
  square: { z: 232, radius: 18, houses: [.25, 1.5, 1.75, .72, 1.28], church: { turn: .5, scale: 1.5 }, court: { turn: 0 } },
}

/**
 * The German lines the insurgents take one after another, each its posts: the trench, the ground by the school up to
 * the street, the two street barricades, close behind each to fire over it, and the entrance
 * to the square. The riflemen nearest the road, about a third of them, also throw stick grenades at the tank
 * (`grenadier`, owner, 2026-11-30).
 */
export const lines = [
  [{ x: -16, z: 63.5, arm: 'machineGun' }, { x: 18, z: 63.5, arm: 'machineGun' }, { x: -8, z: 60.5, arm: 'rifle', kind: 'grenadier' },
    { x: 9, z: 60.5, arm: 'rifle', kind: 'grenadier' }, { x: -28, z: 60.5, arm: 'rifle' }, { x: 28, z: 60.5, arm: 'rifle' }],
  [{ x: -24, z: 75, arm: 'rifle' }, { x: 8, z: 79, arm: 'rifle', kind: 'grenadier' }, { x: 28, z: 86, arm: 'rifle', kind: 'officer' },
    { x: -20, z: 82, arm: 'rifle' }, { x: 23, z: 100, arm: 'rifle' }, { x: 24, z: 108, arm: 'rifle' },
    { x: -18, z: 104, arm: 'rifle' }, { x: -2, z: 114.5, arm: 'rifle', kind: 'grenadier' }, { x: 2, z: 114.5, arm: 'rifle' }],
  [{ x: -3.6, z: 141.8, arm: 'rifle', kind: 'ss' }, { x: -1.2, z: 141.8, arm: 'rifle', kind: 'grenadier' }, { x: 1.2, z: 141.8, arm: 'rifle' },
    { x: 3.6, z: 141.8, arm: 'rifle', kind: 'grenadier' }, { x: -6, z: 142, arm: 'rifle' }],
  [{ x: -3.6, z: 176.8, arm: 'rifle', kind: 'grenadier' }, { x: -1.2, z: 176.8, arm: 'rifle' }, { x: 1.2, z: 176.8, arm: 'rifle', kind: 'grenadier' },
    { x: 3.6, z: 176.8, arm: 'rifle' }, { x: 6, z: 177, arm: 'rifle' }],
  [{ x: -6, z: 219, arm: 'rifle', kind: 'grenadier' }, { x: 6, z: 221, arm: 'rifle' }, { x: 0, z: 224, arm: 'rifle', kind: 'ss' },
    { x: -10, z: 225, arm: 'rifle' }, { x: 10, z: 227, arm: 'rifle', kind: 'grenadier' }],
]

/** Every German post, line after line. */
export const posts = lines.flat()

const inSquare = ({ x, z }) => Math.hypot(x, z - kraljevo.square.z) < kraljevo.square.radius

/** The town is taken when the tank and a living comrade are both on the square: the tank alone cannot hold it. */
export const townTaken = (tank, comrades) => inSquare(tank) && comrades.some(comrade => comrade.alive && inSquare(comrade))

/** How near a shooter his own parapet stands, in metres: he fires over it, not into it. */
const parapet = 3.5

/**
 * How far a shot from `from` the way of `direction` goes before one of `cover`, the meshes that stop bullets, beyond
 * the shooter's own parapet, or Infinity; a body's `obstacleAt`.
 */
export function shotCover(cover) {
  const raycaster = new THREE.Raycaster()
  return (from, direction, reach) => {
    raycaster.set(new THREE.Vector3(from.x, from.y, from.z), new THREE.Vector3(direction.x, direction.y, direction.z).normalize())
    raycaster.near = parapet
    raycaster.far = reach
    return raycaster.intersectObjects(cover)[0]?.distance ?? Infinity
  }
}

/** A sharp hit or sustained push crushes a wall. A light touch can still move the solid bags. */
const crushLoad = 120
const pressureMemory = .38

/** Watch solved contacts and remove crushed bodies between physics steps. */
export function watchSandbagContacts(physics, tank, bags, cover, removeSpot) {
  const touched = new Map(), pressure = new Map(), moving = new Set()
  let scatter
  physics.contacts.onImpact(tank, (point, other, impulse) => {
    const bag = bags.get(other)
    if (!bag) return
    const previous = touched.get(bag)
    touched.set(bag, previous ? { point, x: previous.x + impulse.x, z: previous.z + impulse.z } : { point, ...impulse })
  })
  const stop = physics.afterStep(dt => {
    for (const advance of moving) if (advance(dt)) moving.delete(advance)
    const decay = Math.exp(-dt / pressureMemory)
    for (const [bag, load] of pressure)
      if (load * decay < .5) pressure.delete(bag)
      else pressure.set(bag, load * decay)
    for (const [bag, impulse] of touched) {
      const strength = Math.hypot(impulse.x, impulse.z)
      if (!strength) continue
      const load = (pressure.get(bag) ?? 0) + strength
      if (load < crushLoad) {
        pressure.set(bag, load)
        continue
      }
      pressure.delete(bag)
      bags.delete(physics.contacts.pointerOf(bag.userData.body))
      physics.remove(bag)
      delete bag.userData.body
      cover.splice(cover.indexOf(bag), 1)
      removeSpot(bag.position)
      physics.scene.add(bag)
      scatter ??= sandbagScatter()
      moving.add(scatter.start(bag, impulse))
    }
    touched.clear()
  })
  return () => {
    physics.contacts.remove(tank)
    stop()
    scatter?.dispose()
  }
}

/** The farming school: a two-storey public building of the town's kind. */
const schoolKind = 'european-building'
/** The court on the square, the town's public building adapted for 1941. */
const courtKind = 'kraljevo-court'

/**
 * A felled tree: the half-thickness of its trunk, in metres, which it lies raised by, its `scale` of its model and how
 * far, in radians, it lies off straight across the road.
 */
const felled = { trunk: .3, scale: [.55, 1], slant: .7 }
const fallenKinds = ['burnt-oak', 'oak', 'linden']
/** The standing trees, each two pictures crossed, as light as a tree can be drawn; a felled one needs its body. */
const standingKinds = ['broadleaf', 'young-broadleaf']
/** How far before a German post its own bags lie, and how far aside other cover may lie and still cover it, in metres. */
const postCover = { before: 1.8, aside: 2.5 }

const pillboxModel = { file: 'building/bunker.fbx', size: 3, texture: 'terrain/concrete.jpg' }
/** What to load before the way in is laid out: the German guns, which fight from the start. */
export const gunModels = [...cannonModels, hitModel, wreckModel]
/** Every model of the way in; each of its pieces loads its own. */
export const models = [...gunModels, ...sandbagsModels, ...wireModels, townHouseModel(schoolKind), townHouseModel(courtKind),
  pillboxModel, ...monumentModels,
  ...[...fallenKinds, ...standingKinds].map(kind => trees[kind].model), ...['truck', 'henschel-33', 'barrel', 'ammunition-box'].map(kind => warDebris[kind].model), ...barricadeModels, ...churchModels]

const facades = Object.keys(facadeKinds)
/**
 * The pictures of the ground the fighting goes over: the beaten earth of the road and the stone paving of the street
 * and the square, each tinted by `color` and repeating every `metres`.
 */
const ground = {
  road: { file: 'terrain/dirt.jpg', color: 0xc9b48e, metres: 4 },
  paving: { file: 'walls/stonetiles.jpg', color: 0xd8d4c8, metres: 2 },
}
/**
 * Each barricade is three stretches of sandbags across the road, each light enough, at `mass` kilograms, for the tank
 * to push aside, as it pushed the crates before them.
 */
const barricade = { across: [-1, 0, 1], mass: 110 }
/**
 * A burnt-out lorry weighs about what an empty Opel Blitz does, 2.1 t, against the 6.5 t of the Renault FT, which
 * shoves it aside slowly (owner, 2026-12-08); in kilograms of the physics, where the tank weighs 800.
 */
export const wreckMass = Math.round(800 * 2.1 / 6.5)

/**
 * Lays out the way in on `physics`: builds at once what needs no model, the ground and the street's houses, and the
 * German guns, whose models must have loaded, and gives the `pieces` to build as their models arrive
 * ([piecesOnDemand](../../core3d/assets/piecesOnDemand.js)). Sandbag walls and barricades are loose and give way to
 * the tank. Gives the drawn guns, one for each of `kraljevo.guns`, each with its unseen wreck, for
 * the scene to turn and wreck; the `cover` that stops bullets, everything solid but the wire, which grows as pieces are
 * built; and the `wrecks` to end with the game. Each built piece men fight behind passes its cover spot to `addSpot`,
 * as a `Squad` takes them: the bags, the barricades, the wrecks, the felled trees, the pillboxes and the monument.
 * Every random choice is made here, not as a piece is built, so the way in is the same whenever its models arrive.
 */
export function layKraljevo(physics, addSpot) {
  const { scene } = physics
  const { road, fields, camp, scatter, wire, trench, nests, bunker, guns, school, street, barricades, square } = kraljevo
  const cover = [], wrecks = [], pieces = [], bags = new Map()
  /** Where the cover spots stand before their pieces are built, for the posts to look for theirs. */
  const spotsAt = []
  /** A piece at `at` built by `build` once its `models` have loaded. */
  const piece = (at, models, build) => pieces.push({ at, models, build })
  /** A cover spot at `mesh`, which may move, reaching `radius` out from its middle. */
  const spot = (mesh, radius) => addSpot({ at: mesh.position, radius })

  const looseBags = (mesh, mass, radius) => {
    physics.add(mesh, mass)
    cover.push(mesh)
    spot(mesh, radius)
    if (physics.contacts) bags.set(physics.contacts.pointerOf(mesh.userData.body), mesh)
  }

  /** A fixed box `size` big at `at`, unseen, for what is drawn by `visual`; a shell that strikes it scars there. */
  const solid = (visual, size, at, turn = 0) => {
    const body = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z))
    body.visible = false
    body.position.set(at.x, size.y / 2, at.z)
    body.rotation.y = turn
    physics.add(body, 0)
    cover.push(body)
    if (visual) {
      visual.position.set(at.x, 0, at.z)
      visual.rotation.y = turn
      scene.add(visual)
    }
    return body
  }

  /** A box `size` big at `at` weighing `mass`, unseen, carrying `visual`, for the tank to push; shells scar it there. */
  const loose = (visual, size, at, turn, mass) => {
    const body = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z))
    body.material.visible = false
    body.position.set(at.x, size.y / 2, at.z)
    body.rotation.y = turn
    visual.position.set(0, -size.y / 2, 0)
    body.add(visual)
    physics.add(body, mass)
    cover.push(body)
    return body
  }

  // each surface a little above the one it lies on, so that the two do not flicker where they overlap; its picture
  // `look` repeats every `look.metres` along both sides of its `size`
  const flat = (geometry, { file, color, metres }, size, x, z, y) => {
    const map = groundTexture({ file })
    map.repeat.set(size.x / metres, size.z / metres)
    const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ map, color }))
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(x, y, z)
    mesh.receiveShadow = true
    scene.add(mesh)
  }
  const roadSize = { x: road.width, z: road.to - road.from }
  flat(new THREE.PlaneGeometry(roadSize.x, roadSize.z), ground.road, roadSize, 0, (road.from + road.to) / 2, .02)
  const streetSize = { x: street.half * 2, z: square.z - street.from + street.length }
  flat(new THREE.PlaneGeometry(streetSize.x, streetSize.z), ground.paving, streetSize, 0, (street.from + square.z) / 2, .03)
  const squareSize = square.radius * 2
  flat(new THREE.CircleGeometry(square.radius, 32), ground.paving, { x: squareSize, z: squareSize }, 0, square.z, .035)
  const monumentAt = { x: 0, z: square.z }
  spotsAt.push(monumentAt)
  piece(monumentAt, monumentModels, () => spot(solid(new Milutin().mesh, { x: 10, y: 1.5, z: 10 }, monumentAt), 5))

  const { randFloat } = THREE.MathUtils

  // the barbed wire before the trench, across the road too, light enough for the tank to knock over (owner, 2026-11-28)
  for (let x = -wire.half; x < wire.half; x += WireFence.width) {
    const at = { x: x + WireFence.width, z: wire.z }
    piece(at, wireModels, () => {
      const { mesh } = new WireFence()
      mesh.position.x = at.x
      mesh.position.z = at.z
      physics.add(mesh, WireFence.mass)
    })
  }

  // the walls of bags of the trench and the nests are loose, for the tank to push aside (owner, 2026-11-28)
  const sandbags = (at, turn = 0) => {
    spotsAt.push(at)
    piece(at, sandbagsModels, () => {
      const { mesh } = new SandbagWall()
      mesh.position.x = at.x
      mesh.position.z = at.z
      mesh.rotation.y = turn
      looseBags(mesh, SandbagWall.mass, .6)
    })
  }
  const bag = SandbagWall.width
  const parapetAcross = ({ z, half, gap }) => {
    for (let x = -half; x < half; x += bag)
      if (Math.abs(x + bag / 2) > gap) sandbags({ x: x + bag / 2, z })
  }
  parapetAcross(trench)
  parapetAcross(camp)
  for (const side of [-1, 1]) sandbags({ x: side * (camp.half + 1), z: camp.z - bag / 2 }, Math.PI / 2)

  // each machine gun behind a wall of bags with a bag either side
  for (const { x, z } of nests) {
    sandbags({ x, z })
    for (const side of [-1, 1]) sandbags({ x: x + side * 2.6, z: z + 2 }, Math.PI / 2)
  }

  for (const at of [bunker, camp.bunker]) {
    spotsAt.push(at)
    piece(at, [pillboxModel], () => {
      const pillbox = loadedModel(pillboxModel).clone(true)
      const size = new THREE.Box3().setFromObject(pillbox).getSize(new THREE.Vector3())
      spot(solid(pillbox, size, at), Math.max(size.x, size.z) / 2)
    })
  }

  // Each gun turns to its target. Its damaged and destroyed models wait at the same anchor.
  const gunVisuals = guns.map(at => {
    const visual = loadedModel(cannonModels[0]).clone(true)
    const body = solid(visual, hitBox, at)
    const damaged = loadedModel(hitModel).clone(true)
    const wreck = loadedModel(wreckModel).clone(true)
    for (const mesh of [damaged, wreck]) {
      mesh.position.copy(visual.position)
      mesh.visible = false
      scene.add(mesh)
    }
    return { visual, damaged, wreck, body }
  })

  // the farming school by the road, its long side along it and its near side `school.x` from the road's middle
  piece(school, [townHouseModel(schoolKind)], () => {
    const schoolHouse = new TownHouse(schoolKind).mesh
    const schoolSize = new THREE.Box3().setFromObject(schoolHouse).getSize(new THREE.Vector3())
    solid(schoolHouse, schoolSize, { x: school.x + schoolSize.z / 2, z: school.z }, Math.PI / 2)
  })

  // the street: houses face each other across it
  for (let i = 0; i < street.houses; i++)
    for (const side of [-1, 1]) {
      const height = THREE.MathUtils.randFloat(...street.height)
      const facade = facades[(i * 2 + (side + 1) / 2) % facades.length]
      const depth = 12
      const { mesh } = new FacadeHouse({ facade, width: street.length, height, depth })
      mesh.position.x = side * (street.half - 5 + depth / 2)
      mesh.position.z = street.from + i * (street.length + street.gap)
      // its front, +z, to the street
      mesh.rotation.y = -side * Math.PI / 2
      physics.add(mesh, 0)
      cover.push(mesh)
    }

  // the square, built round but where the street comes in, at half a turn
  square.houses.forEach((turn, i) => {
    const angle = Math.PI * turn
    const height = THREE.MathUtils.randFloat(...street.height)
    const { mesh } = new FacadeHouse({ facade: facades[i % facades.length], width: 16, height, depth: 10 })
    const distance = square.radius + 8
    mesh.position.x = Math.sin(angle) * distance
    mesh.position.z = square.z + Math.cos(angle) * distance
    // its front, +z, to the middle of the square
    mesh.rotation.y = angle + Math.PI
    physics.add(mesh, 0)
    cover.push(mesh)
  })

  /** Where the square's edge is at `angle`, before a building there; the building stands back from it by its own size. */
  const squareEdge = angle => ({ x: Math.sin(angle) * square.radius, z: square.z + Math.cos(angle) * square.radius })

  // the church, its tower and door toward the monument, solid as its walls
  const churchAngle = Math.PI * square.church.turn
  piece(squareEdge(churchAngle), churchModels, () => {
    const church = new Church().mesh
    church.scale.multiplyScalar(square.church.scale)
    const churchSize = new THREE.Box3().setFromObject(church).getSize(new THREE.Vector3())
    const churchDistance = square.radius + churchSize.z / 2
    solid(church, churchSize, { x: Math.sin(churchAngle) * churchDistance, z: square.z + Math.cos(churchAngle) * churchDistance }, churchAngle)
  })

  // the court, its front, +z, with the door to the middle of the square
  const courtAngle = Math.PI * square.court.turn
  piece(squareEdge(courtAngle), [townHouseModel(courtKind)], () => {
    const court = new TownHouse(courtKind).mesh
    const courtSize = new THREE.Box3().setFromObject(court).getSize(new THREE.Vector3())
    const courtDistance = square.radius + courtSize.z / 2
    solid(court, courtSize, { x: Math.sin(courtAngle) * courtDistance, z: square.z + Math.cos(courtAngle) * courtDistance }, courtAngle + Math.PI)
  })

  for (const z of barricades)
    for (const side of barricade.across) {
      const at = { x: side * Barricade.width, z }
      spotsAt.push(at)
      piece(at, barricadeModels, () => {
        const { mesh } = new Barricade()
        mesh.position.x = at.x
        mesh.position.z = at.z
        looseBags(mesh, barricade.mass, .5)
      })
    }

  // a German post with no bags, barricade or wall just before it gets its own wall of bags, to fire over
  for (const post of posts) {
    const covered = spotsAt.some(at => Math.abs(at.x - post.x) < postCover.aside
      && post.z - at.z > 0 && post.z - at.z < postCover.before + 1)
    if (!covered) sandbags({ x: post.x, z: post.z - postCover.before })
  }

  // the lorries and felled trees lie across the way to the Germans, their long side toward them
  const strewn = {
    bags: at => sandbags(at, randFloat(-.4, .4)),
    lorry: at => {
      const kind = Math.random() < .5 ? 'truck' : 'henschel-33', turn = Math.PI / 2 + randFloat(-.3, .3)
      piece(at, [warDebris[kind].model], () => {
        const lorry = new TruckDebris(kind)
        lorry.setState('wreck')
        wrecks.push(lorry)
        const { mesh } = lorry
        const size = new THREE.Box3().setFromObject(mesh).getSize(new THREE.Vector3())
        spot(loose(mesh, size, at, turn, wreckMass), size.x / 2)
      })
    },
    tree: at => {
      // each of its own kind and size, rolled on its trunk, lying from its stump outward, away from the road, at a slant
      const kind = fallenKinds[Math.floor(Math.random() * fallenKinds.length)], scale = randFloat(...felled.scale)
      const roll = Math.random() * Math.PI * 2
      const out = Math.sign(at.x), yaw = randFloat(-felled.slant, felled.slant), length = trees[kind].model.size * scale
      const middle = { x: at.x + out * Math.cos(yaw) * length / 2, z: at.z - out * Math.sin(yaw) * length / 2 }
      piece(at, [trees[kind].model], () => {
        const { mesh } = new Tree(kind)
        mesh.scale.multiplyScalar(scale)
        mesh.rotation.set(0, roll, -out * Math.PI / 2, 'ZYX')
        const fallen = new THREE.Group()
        fallen.add(mesh)
        fallen.position.set(at.x, felled.trunk, at.z)
        fallen.rotation.y = yaw
        scene.add(fallen)
        spot(solid(null, { x: length, y: felled.trunk * 4, z: felled.trunk * 4 }, middle, yaw), felled.trunk * 2)
      })
    },
  }
  // each piece clear of the posts, the guns, the pillboxes, the trees and the other pieces
  const taken = [...posts, ...guns, bunker, camp.bunker]
  const clear = (at, apart) => !taken.some(other => Math.hypot(other.x - at.x, other.z - at.z) < apart)
  // nothing grows across the lines, the wire or the road
  const across = [camp, wire, trench].map(({ z, half }) => ({ z, half: half + 2 }))
  const growsAt = at => Math.abs(at.x) >= fields.aside[0] && clear(at, 3)
    && !across.some(({ z, half }) => Math.abs(at.z - z) < 3 && Math.abs(at.x) < half)
    && !(at.x > school.x - 3 && Math.abs(at.z - school.z) < 15)
  // a tree nearer the front may be struck by a shell
  const plant = at => {
    const kind = at.z > camp.z && Math.random() < scatter.burnt ? 'burnt-oak' : standingKinds[Math.random() < .7 ? 0 : 1]
    const scale = randFloat(...fields.height), turn = Math.random() * Math.PI * 2
    taken.push(at)
    piece(at, [trees[kind].model], () => {
      const tree = new Tree(kind).mesh
      tree.scale.multiplyScalar(scale)
      spot(solid(tree, { x: .6, y: 4, z: .6 }, at, turn), .3)
    })
  }
  const field = () => ({ x: randFloat(...fields.aside) * (Math.random() < .5 ? -1 : 1), z: randFloat(fields.from, fields.to) })
  for (let planted = 0, tries = 0; planted < fields.trees && tries < fields.trees * 10; tries++) {
    const at = field()
    if (!growsAt(at)) continue
    plant(at)
    planted++
  }
  for (let i = 0; i < fields.groves; i++) {
    const middle = field()
    const count = THREE.MathUtils.randInt(...fields.grove.trees)
    for (let planted = 0, tries = 0; planted < count && tries < count * 10; tries++) {
      const angle = Math.random() * Math.PI * 2, away = Math.random() * fields.grove.radius
      const at = { x: middle.x + Math.cos(angle) * away, z: middle.z + Math.sin(angle) * away }
      if (!growsAt(at)) continue
      plant(at)
      planted++
    }
  }
  for (const { from, to, count, half, kinds = scatter.mix } of scatter.stretches)
    for (let placed = 0, tries = 0; placed < count && tries < 50; tries++) {
      const kind = kinds[Math.floor(Math.random() * kinds.length)]
      const at = { x: randFloat(scatter.kinds[kind].aside, half) * (Math.random() < .5 ? -1 : 1), z: randFloat(from, to) }
      if (taken.some(other => Math.hypot(other.x - at.x, other.z - at.z) < scatter.apart)) continue
      strewn[kind](at)
      taken.push(at)
      placed++
    }

  const scorchMap = new THREE.TextureLoader().load(assets.images + scorchPicture)
  const anywhere = () => {
    const { from, to, half } = scatter.stretches[Math.floor(Math.random() * scatter.stretches.length)]
    return { x: randFloat(-half, half), z: randFloat(from, to) }
  }
  for (let i = 0; i < scatter.scorches; i++) {
    const mesh = createScorch(randFloat(...scatter.scorch), scorchMap)
    const { x, z } = anywhere()
    mesh.position.x = x
    mesh.position.z = z
    mesh.rotation.z = Math.random() * Math.PI * 2
    scene.add(mesh)
  }
  for (let i = 0; i < scatter.litter; i++) {
    const kind = i % 2 ? 'barrel' : 'ammunition-box'
    const at = anywhere()
    if (taken.some(other => Math.hypot(other.x - at.x, other.z - at.z) < 2)) continue
    const turn = Math.random() * Math.PI * 2
    piece(at, [warDebris[kind].model], () => {
      const { mesh } = new WarDebris(kind)
      mesh.position.set(at.x, 0, at.z)
      mesh.rotation.y = turn
      scene.add(mesh)
    })
  }
  return { gunVisuals, cover, wrecks, pieces, bags }
}
