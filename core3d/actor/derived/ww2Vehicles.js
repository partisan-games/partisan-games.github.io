import { Vector3 } from 'three'
import tankCondition from './tankCondition.js'
import trackMotion from './trackMotion.js'
import { hits, toughness } from '/core/gameplay/durability.js'
import { paints } from './ww2/paints.js'
import pool from '/data/ww2Vehicles.json' with { type: 'json' }

/**
 * A model as a game loads it, measured in three.js: `size` is the vehicle's real height in metres, or what its
 * `sizeNote` says, and `noseDeg` turns its front to -z, as the character view expects; `muzzle` is where its gun's flash comes out, the middle of
 * the mouth of its barrel, unless its model has a part `muzzle` there, which turns with its turret and gun; and `alphaTest` serves parts drawn as pictures with transparent corners. The parts of a pool vehicle
 * merge into one draw per material, but for those its model marks as moving, as a turret or a belt.
 */
const model = ({ file, size, noseDeg = 0, alphaTest }) =>
  ({ file, size, angle: noseDeg * Math.PI / 180, fitVisible: true, mergeStill: true, ...alphaTest && { alphaTest } })

/**
 * The vehicles of the Second World War the project has models of and no game uses yet ([data](../../../data/ww2Vehicles.json)):
 * a pool for games, each with the paint of its army and its model; a look with a `file` of its own is another model.
 */
export const vehicles = Object.fromEntries(Object.entries(pool).map(([id, { file, size, noseDeg, alphaTest, paint, looks, ...record }]) =>
  [id, { ...record, paint: paints[paint], model: model({ file, size, noseDeg, alphaTest }),
    ...looks && { looks: looks.map(({ file: lookFile, size: lookSize, noseDeg: lookNose = noseDeg, ...look }) =>
      ({ ...look, ...lookFile && { model: model({ file: lookFile, size: lookSize, noseDeg: lookNose }) } })) } }]))

/**
 * The belts of a pool model that has them pictured, scrolling as `body` drives: the model gives the length of a link
 * (`linkPitch` in the belt's extras), and the belt's own place gives the gauge.
 */
function poolTracks(mesh, body) {
  const belt = mesh.getObjectByName('track-left')
  if (!belt?.userData.linkPitch) return null
  belt.geometry.computeBoundingBox()
  const halfGauge = Math.abs(belt.geometry.boundingBox.getCenter(new Vector3()).x)
  return trackMotion(mesh, () => body, { linkPitch: belt.userData.linkPitch, halfGauge })
}

/** How fast each class drives, as the Hotchkiss and the Renault of the games do. */
const speeds = { lightTank: 2, mediumTank: 2, heavyTank: 2, armoredCar: 3, car: 3, truck: 3, mine: 1 }

/** How the vehicle `id` looks and fights: a body of its class, whose gun, if it has one, fires as its shot. */
export function descriptionOf(id) {
  const { kind, shell, model, muzzle } = vehicles[id]
  const body = { speed: speeds[kind], ...toughness(kind) }
  const description = { model, animDict: {}, partMotion: tankCondition(poolTracks), deathPose: 'armor', body }
  if (!shell) return description
  const { damage } = hits[shell]
  return { ...description, attackSound: 'cannon-shot.mp3', attackProfile: 'cannon', cannonFlash: { muzzle, muzzleNode: 'muzzle' },
    body: { ...body, damage: [damage, damage], reach: 40, strikeHeight: muzzle[1], strikeAhead: -muzzle[2], actions: { attack: .8 } } }
}

/** Every model the pool loads. */
export const models = Object.values(vehicles)
  .flatMap(({ model: made, looks = [] }) => [made, ...looks.flatMap(look => look.model ?? [])])
