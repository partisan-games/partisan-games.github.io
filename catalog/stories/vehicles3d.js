import Stage3D from '../Stage3D.js'
import { outOfWar } from '../outOfWar.js'
import turretKeys, { turretsOf } from '../turretKeys.js'
import tankPlayerControls from '../tankPlayerControls.js'
import { requestModels } from '/core3d/assets/models.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import * as pool from '/core3d/actor/derived/ww2Vehicles.js'
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }

const subgroups = { lightTank: 'Tenkovi', mediumTank: 'Tenkovi', heavyTank: 'Tenkovi', armoredCar: 'Oklopna vozila',
  car: 'Automobili', truck: 'Kamioni', motorcycle: 'Motocikli' }

/**
 * The record of vehicle `id`; a lowpoly, detailed or paper-like copy, another model of a type or one with its top up
 * shares that of the vehicle it stands in for.
 */
const statisticsOf = id => modelStatistics[id] ?? modelStatistics[id.replace(/(-lowpoly|-top|-paper|-detailed)?(-\d+)?$/, '')]

const catalogVehicles = Object.entries(pool.vehicles).filter(([id, { name }]) => !outOfWar(id, name))

/** The catalogued vehicles of the pool, each a body of a game no game uses yet (owner, 2026-12-03). */
export const vehicles = catalogVehicles.map(([id, { name, kind, paint, model: made, looks }]) => ({
  id: `${id}-3d`, name, block: pool, stage: Stage3D, catalogGroup: ['Vozila'],
  subgroup: subgroups[kind],
  looks: looks?.map(({ id: look, name: lookName, model: other }) => ({ id: look, name: lookName, value: other ?? made })),
  async create(stage, way, shown = made) {
    await requestModels([shown])
    const { body, model } = makeCharacter({ ...pool.descriptionOf(id), model: shown }, { wreckState: true })
    body.physical = statisticsOf(pool.vehicles[id].physicalModel ?? id)
    stage.add(body, model)
    // seen without its pictures, it shows the paint of its army
    stage.paint = paint
    const turrets = turretsOf(model.mesh)
    if (subgroups[kind] === 'Tenkovi') tankPlayerControls(stage, body, turrets)
    else {
      stage.controllers.push({
        update() {
          body.steer({ ahead: body.state === 'move' ? 1 : 0 })
        },
      })
      if (turrets.length) stage.controllers.push(turretKeys(turrets))
    }
    return body
  },
}))
