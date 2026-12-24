import tankCondition from './tankCondition.js'
import { vehicleTravel } from './vehicleTravel.js'
import { hits, toughness } from '/core/gameplay/durability.js'
import { paints } from './ww2/paints.js'
import pool from '/data/ww2Vehicles.json' with { type: 'json' }
import { gunSounds } from '/core/actor/gunSounds.js'

/**
 * A model as a game loads it, measured in three.js: `size` is the vehicle's real height in metres, or what its
 * `sizeNote` says, and `noseDeg` turns its front to -z, as the character view expects; `muzzle` is where its gun's flash comes out, the middle of
 * the mouth of its barrel, unless its model has a part `muzzle` there, which turns with its turret and gun. The parts of a pool vehicle
 * merge into one draw per material, but for those its model marks as moving, as a turret or a belt.
 */
const model = ({ file, size, noseDeg = 0, materials, catalogId }) =>
  ({ file, size, angle: noseDeg * Math.PI / 180, fitVisible: true, mergeStill: true,
    ...catalogId && { catalogId }, ...materials && { materials } })

/**
 * The vehicles of the Second World War the project has models of and no game uses yet ([data](../../../data/ww2Vehicles.json)):
 * a pool for games, each with the paint of its army and its model; a look with a `file` of its own is another model,
 * one with `materials` its model painted anew.
 */
export const vehicles = Object.fromEntries(Object.entries(pool).map(([id, { file, size, noseDeg, paint, looks, catalogId, ...record }]) =>
  [id, { ...record, paint: paints[paint], model: model({ file, size, noseDeg, catalogId }),
    ...looks && { looks: looks.map(({ file: lookFile, size: lookSize = size, noseDeg: lookNose = noseDeg, materials, ...look }) =>
      ({ ...look, ...(lookFile || materials) && { model: model({ file: lookFile ?? file, size: lookSize, noseDeg: lookNose, materials, catalogId }) } })) } }]))

const poolTravel = (mesh, body) => vehicleTravel(mesh, () => body)

/** How fast each class drives, as the Hotchkiss and the Renault of the games do. */
const speeds = { lightTank: 2, mediumTank: 2, heavyTank: 2, armoredCar: 3, car: 3, truck: 3, motorcycle: 3 }

/**
 * How the vehicle `id` looks and fights: a body of its class, whose gun, if it has one, fires as its shot: a cannon's
 * with its bang and flash, a machine gun's, whose shot is a bullet, with a burst.
 */
export function descriptionOf(id) {
  const { kind, shell, model, muzzle } = vehicles[id]
  const body = { speed: speeds[kind], ...toughness(kind) }
  const description = { model, animDict: {}, partMotion: tankCondition(poolTravel), deathPose: 'armor', body }
  if (!shell) return description
  const { damage, bullet } = hits[shell]
  const fire = bullet ? { attackSound: gunSounds.burst.shot, attackProfile: 'rifle' }
    : { attackSound: gunSounds.cannon.shot, attackProfile: 'cannon', cannonFlash: { muzzle, muzzleNode: 'muzzle' } }
  return { ...description, ...fire,
    body: { ...body, damage: [damage, damage], reach: 40, strikeHeight: muzzle[1], strikeAhead: -muzzle[2], actions: { attack: .8 } } }
}

/** Every model the pool loads. */
export const models = Object.values(vehicles)
  .flatMap(({ model: made, looks = [] }) => [made, ...looks.flatMap(look => look.model ?? [])])
