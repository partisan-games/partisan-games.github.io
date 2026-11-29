import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { grenadierArt, grenadier2Art } from '/core/actor/soldiers/grenadierArt.js'
import { topProjection } from '/core/actor/projection.js'
import { fromAbove } from './helpers.js'
import scales from '../scales.js'
import { playerControls } from '../playerControls.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import GrenadierKeys from '/core/gameplay/controllers/GrenadierKeys.js'

/** Bunker is seen from above at 40 px a metre. */
const pxPerMeter = scales.top
const game = 'Bunker'
const views = stage => {
  fromAbove(stage)
  return { projection: topProjection({ pxPerMeter }), camera: stage }
}
const middle = stage => ({ x: stage.width / 2 / pxPerMeter, z: stage.height / 2 / pxPerMeter })

const put = (stage, body, view) => {
  stage.add(body, view)
  return body
}

/** The player's grenadier, walked and throwing on the keys and buttons of the game, with grenades to test without end. */
const grenadier = art => (stage, way = 1) => {
  const body = new SideSoldier({ kind: sideSoldierModule.sideSoldiers.grenadier, ...middle(stage) })
  body.face(way)
  playerControls(stage, input => new GrenadierKeys(body, { input }), inputLayouts.grenadier)
  return put(stage, body, new SideSoldierSprite(body, { ...views(stage), art, z: -1 }))
}

export const soldiers = [
  { id: 'bombas', art: grenadierArt, name: 'Bombaš (automat)', game, pxPerMeter, way: 1, block: sideSoldierModule, create: grenadier(grenadierArt),
    catalogGroup: ['Vojnici', 'Partizani'] },
  { id: 'bombas-2', art: grenadier2Art, name: 'Bombaš (puška)', game, pxPerMeter, way: 1, block: sideSoldierModule, create: grenadier(grenadier2Art),
    catalogGroup: ['Vojnici', 'Partizani'] },
]
