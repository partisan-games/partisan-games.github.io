import Stage3D from '../Stage3D.js'
import { requestModels } from '/core3d/assets/models.js'
import makeCharacter from '/core3d/actor/characters/makeCharacter.js'
import * as pool from '/core3d/actor/derived/ww2Vehicles.js'

const subgroups = { lightTank: 'Tenkovi', mediumTank: 'Tenkovi', heavyTank: 'Tenkovi', armoredCar: 'Oklopna vozila',
  car: 'Automobili', truck: 'Kamioni', mine: 'Tenkovi' }

/** The vehicles of the pool, each a body of a game no game uses yet (owner, 2026-12-03). */
export const vehicles = Object.entries(pool.vehicles).map(([id, { name, kind, model: made }]) => ({
  id: `${id}-3d`, name, game: 'Zajednička biblioteka', block: pool, stage: Stage3D, catalogGroup: ['Vozila'],
  subgroup: subgroups[kind],
  ...id === 'panhard-178' && { looks: [
    { id: 'dunkelgrau', name: 'Dunkelgrau',
      value: { ...made, file: 'vehicle/armored-car/panhard-178/german-dunkelgrau.glb' } },
    { id: 'maskirna', name: 'Maskirna', value: made },
  ] },
  async create(stage, way, shown = made) {
    await requestModels([shown])
    const { body, model } = makeCharacter({ ...pool.descriptionOf(id), model: shown }, { wreckState: true })
    stage.add(body, model)
    stage.controllers.push({
      update() {
        body.steer({ ahead: body.state === 'move' ? 1 : 0 })
      },
    })
    return body
  },
}))
