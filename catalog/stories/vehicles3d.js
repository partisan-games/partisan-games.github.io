import { MathUtils } from 'three'
import Stage3D from '../Stage3D.js'
import Input from '/core/io/Input.js'
import { requestModels } from '/core3d/assets/models.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import * as pool from '/core3d/actor/derived/ww2Vehicles.js'
import { inCatalog } from '../outOfWar.js'
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }

const subgroups = { lightTank: 'Tenkovi', mediumTank: 'Tenkovi', heavyTank: 'Tenkovi', armoredCar: 'Oklopna vozila',
  car: 'Automobili', truck: 'Kamioni', mine: 'Tenkovi' }

/**
 * The record of vehicle `id`; a lowpoly, detailed or paper-like copy, another model of a type or one with its top up
 * shares that of the vehicle it stands in for.
 */
const statisticsOf = id => modelStatistics[id] ?? modelStatistics[id.replace(/(-lowpoly|-top|-paper|-detailed)?(-\d+)?$/, '')]

/** How far a turret turns in a second, in radians: a full turn in about 20 s, as a hand-cranked one. */
const turretSpeed = .3

/** How far a gun rises or sinks in a second, in radians. */
const gunSpeed = .2

/**
 * The left and right arrows, on the keyboard and on the screen, as the standard controls show them (owner), and the
 * strafe keys, Q and E, turn the `turret` left and right while held (owner); the up and down arrows raise and lower its
 * `gun`, if it has one, between the degrees of its model's `elevation`.
 */
function turretKeys(turret, gun) {
  const input = new Input({ useJoystick: true })
  const [low, high] = (gun?.userData.elevation ?? [0, 0]).map(MathUtils.degToRad)
  return {
    update(dt) {
      const way = Number(input.left || input.strafeLeft) - Number(input.right || input.strafeRight)
      turret.rotateY(way * turretSpeed * dt)
      if (gun) gun.rotation.x = MathUtils.clamp(gun.rotation.x + (Number(input.up) - Number(input.down)) * gunSpeed * dt, low, high)
    },
    end: () => input.end(),
  }
}

/** The vehicles of the pool, each a body of a game no game uses yet (owner, 2026-12-03). */
export const vehicles = Object.entries(pool.vehicles).filter(inCatalog).map(([id, { name, kind, paint, model: made, looks }]) => ({
  id: `${id}-3d`, name, game: 'Zajednička biblioteka', block: pool, stage: Stage3D, catalogGroup: ['Vozila'],
  subgroup: subgroups[kind],
  looks: looks?.map(({ id: look, name: lookName, model: other }) => ({ id: look, name: lookName, value: other ?? made })),
  async create(stage, way, shown = made) {
    await requestModels([shown])
    const { body, model } = makeCharacter({ ...pool.descriptionOf(id), model: shown }, { wreckState: true })
    body.physical = statisticsOf(pool.vehicles[id].physicalModel ?? id)
    stage.add(body, model)
    // seen without its pictures, it shows the paint of its army
    stage.paint = paint
    stage.controllers.push({
      update() {
        body.steer({ ahead: body.state === 'move' ? 1 : 0 })
      },
    })
    const turret = model.mesh.getObjectByName('turret')
    if (turret) stage.controllers.push(turretKeys(turret, turret.getObjectByName('gun')))
    return body
  },
}))
