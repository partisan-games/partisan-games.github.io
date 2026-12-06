import { gameTitles } from '/games.js'
import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { grenadierArt, grenadier2Art } from '/core/actor/soldiers/grenadierArt.js'
import { topProjection } from '/core/actor/projection.js'
import { fromAbove, yawOf } from './helpers.js'
import scales from '../scales.js'
import { playerControls } from '../playerControls.js'
import { inputLayouts } from '/core/io/inputLayouts.js'
import GrenadierKeys from '/core/gameplay/controllers/GrenadierKeys.js'

/** Bunker is seen from above at 40 px a metre. */
const pxPerMeter = scales.top
const game = gameTitles('krupanj')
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

/** The arrow keys and buttons of `input` but for up and down, so a soldier is walked only left and right. */
const acrossOnly = input => new Proxy(input, { get: (keys, key) => key !== 'up' && key !== 'down' && keys[key] })

/**
 * The grenadier as a soldier seen from the side, on the ground of a classic 2D view, walked only left and right; in
 * his game he walks all four ways (owner, 2026-12-06).
 */
const sideGrenadier = art => (stage, way = 1) => {
  const kind = sideSoldierModule.sideSoldiers.grenadier
  const body = new SideSoldier({ kind, x: stage.width / 2 / stage.projection.pxPerMeter, y: kind.size.height / 2,
    yaw: yawOf(way), clock: stage.session.clock })
  playerControls(stage, input => new GrenadierKeys(body, { input: acrossOnly(input) }), inputLayouts.grenadier)
  return put(stage, body, new SideSoldierSprite(body, { art, projection: stage.projection, camera: stage }))
}

export const soldiers = [
  { id: 'bombas', art: grenadierArt, name: 'Bombaš (automat)', game, pxPerMeter: scales.side, way: 1, block: sideSoldierModule,
    create: sideGrenadier(grenadierArt) },
  { id: 'bombas-2', art: grenadier2Art, name: 'Bombaš (puška)', game, pxPerMeter, way: 1, block: sideSoldierModule, create: grenadier(grenadier2Art) },
]
