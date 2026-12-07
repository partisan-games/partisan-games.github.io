import Stage3D from '../Stage3D.js'
import { requestModels } from '/core3d/assets/models.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import * as pool from '/core3d/actor/derived/ww2Vehicles.js'
import { inCatalog } from '../outOfWar.js'
import { modelStatistics } from '/core/gameplay/modelStatistics.js'

const subgroups = { lightTank: 'Tenkovi', mediumTank: 'Tenkovi', heavyTank: 'Tenkovi', armoredCar: 'Oklopna vozila',
  car: 'Automobili', truck: 'Kamioni', mine: 'Tenkovi' }

/** The record of vehicle `id`, a lowpoly copy sharing that of the vehicle it stands in for. */
const statisticsOf = id => modelStatistics[id] ?? modelStatistics[id.replace(/-lowpoly(-\d+)?$/, '')]

/** The vehicles of the pool, each a body of a game no game uses yet (owner, 2026-12-03). */
export const vehicles = Object.entries(pool.vehicles).filter(inCatalog).map(([id, { name, kind, model: made, looks }]) => ({
  id: `${id}-3d`, name, game: 'Zajednička biblioteka', block: pool, stage: Stage3D, catalogGroup: ['Vozila'],
  subgroup: subgroups[kind],
  looks: looks?.map(({ id: look, name: lookName, model: other }) => ({ id: look, name: lookName, value: other ?? made })),
  async create(stage, way, shown = made) {
    await requestModels([shown])
    const { body, model } = makeCharacter({ ...pool.descriptionOf(id), model: shown }, { wreckState: true })
    body.physical = statisticsOf(id)
    stage.add(body, model)
    stage.controllers.push({
      update() {
        body.steer({ ahead: body.state === 'move' ? 1 : 0 })
      },
    })
    return body
  },
}))
