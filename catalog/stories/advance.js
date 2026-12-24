import createAdvanceActor from '/core/actor/createAdvanceActor.js'
import modelStatistics from '/data/modelStatistics.json' with { type: 'json' }
import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import SideSoldierSprite from '/core/actor/soldiers/SideSoldierSprite.js'
import { yawOf } from './helpers.js'
import * as advanceArt from '/core/actor/advanceArt.js'
import scales from '../scales.js'
import { vehicleGroup } from '../vehicleGroups.js'

const pxPerMeter = scales.side

function story(kind, id, name, physical) {
  return { id, name, art: advanceArt.default[kind], pxPerMeter, way: 1, block: advanceArt, catalogGroup: vehicleGroup('tank'),
    create(stage, way) {
      const actor = createAdvanceActor(kind, { x: stage.width / 2,
        get feet() {
          return stage.groundY
        }, pixelsPerMeter: pxPerMeter, direction: way })
      actor.physical = physical
      stage.add(actor)
      return actor
    },
  }
}

/** A German of `kind` from the advance, a soldier like any other of his view; his bullets hit the stand-in. */
const soldier = (art, kind, id, name, artViews) => ({ id, name, art, pxPerMeter, way: 1,
  block: sideSoldierModule,
  ...artViews && { artViews, looks: [
    { id: 'bocno', name: 'Bočno', value: 'side' },
    { id: 'spreda', name: 'Spreda', value: 'front' },
  ] },
  create(stage, way, view = 'side') {
    const body = new SideSoldier({ kind, x: stage.width / 2 / stage.projection.pxPerMeter, y: kind.size.height / 2,
      yaw: yawOf(way), targets: [stage.dummy] })
    stage.add(body, new SideSoldierSprite(body, { art: artViews?.[view] ?? art, projection: stage.projection, camera: stage }))
    return body
  } })

const { sideSoldiers } = sideSoldierModule
const arts = advanceArt.default
export const soldiers = [
  soldier(arts.rifleman, sideSoldiers.germanInfantry, 'advance-strelac', 'Pešadijski strelac'),
  soldier(advanceArt.advanceGunnerViews.side, sideSoldiers.germanGunner, 'advance-mitraljezac', 'Pešadijski mitraljezac (šal)', advanceArt.advanceGunnerViews),
  soldier(advanceArt.advanceBackpackViews.side, sideSoldiers.germanPackInfantry, 'advance-strelac-ranac', 'Pešadijski strelac (ranac)', advanceArt.advanceBackpackViews),
  soldier(advanceArt.advanceOfficerViews.side, sideSoldiers.germanOfficer, 'advance-podoficir', 'Pešadijski podoficir', advanceArt.advanceOfficerViews),
]

export const vehicles = [
  story('tank', 'panzer-iii', 'Panzer III', modelStatistics['panzer-iii']),
  story('t34', 't34-85', 'T-34-85', modelStatistics['t-34-85']),
]
