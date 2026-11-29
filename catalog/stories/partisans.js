import SideSoldier, * as sideSoldierModule from '/core/gameplay/bodies/soldiers/SideSoldier.js'
import PartisanSprite from '/core/actor/soldiers/PartisanSprite.js'
import RiflemanSprite from '/core/actor/soldiers/RiflemanSprite.js'
import { actorArt } from '/core/actor/reinforcementArt.js'
import courierArt from '/core/actor/soldiers/courierArt.js'
import { yawOf } from './helpers.js'
import scales from '../scales.js'

export const soldiers = [
  ['runner', 'partizanski-strelac-trk', 'Strelac (trk)', 'Do Trsta', scales.side],
  ['lmg', 'partizanski-puskomitraljezac', 'Puškomitraljezac', 'Do Trsta, Franjo Kluz', scales.side],
  ['loader', 'aerodromska-posada', 'Aerodromska posada', 'Franjo Kluz', scales.side],
].map(([role, id, name, game, pxPerMeter]) => ({ id, art: actorArt[`partisan-${role}`], catalogGroup: ['Vojnici', 'Partizani'], name, game, pxPerMeter, block: sideSoldierModule, way: 1,
  create(stage, way) {
    const body = new SideSoldier({ kind: sideSoldierModule.sideSoldiers[role], role, x: stage.width / 2 / stage.projection.pxPerMeter, y: .9,
      yaw: yawOf(way), targets: [stage.dummy] })
    const view = new PartisanSprite(body, { projection: stage.projection, camera: stage })
    stage.add(body, view)
    return body
  } })).concat({
  id: 'partizanski-kurir', art: courierArt, catalogGroup: ['Vojnici', 'Partizani'], name: 'Kurir', game: 'Katalog', pxPerMeter: scales.side,
  way: 1, block: sideSoldierModule,
  create(stage, way) {
    const kind = sideSoldierModule.sideSoldiers.courier
    const body = new SideSoldier({ kind, x: stage.width / 2 / stage.projection.pxPerMeter,
      y: kind.size.height / 2, yaw: yawOf(way), clock: stage.session.clock, targets: [stage.dummy] })
    stage.add(body, new RiflemanSprite(body, { art: courierArt, projection: stage.projection, camera: stage }))
    return body
  },
})
